import { createContext, useContext, useEffect, useReducer, useCallback, useMemo, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

const CART_KEY = 'agroancash_cart';

function loadLocalCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalCart(items) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'LOAD': {
      return action.payload || [];
    }
    case 'ADD_ITEM': {
      const existing = state.find(
        i => i.product_id === action.payload.product_id
      );
      if (existing) {
        return state.map(i =>
          i.product_id === action.payload.product_id
            ? {
                ...i,
                quantity_kg: i.quantity_kg + action.payload.quantity_kg,
                incoterm: action.payload.incoterm || i.incoterm,
                incoterm_place: action.payload.incoterm_place || i.incoterm_place,
              }
            : i
        );
      }
      return [...state, { ...action.payload, id: crypto.randomUUID() }];
    }
    case 'UPDATE_ITEM': {
      return state.map(i =>
        i.id === action.payload.id ? { ...i, ...action.payload } : i
      );
    }
    case 'REMOVE_ITEM': {
      return state.filter(i => i.id !== action.payload);
    }
    case 'CLEAR': {
      return [];
    }
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, dispatch] = useReducer(cartReducer, [], loadLocalCart);

  // Persistir en localStorage
  useEffect(() => {
    saveLocalCart(items);
  }, [items]);

  // Sincronizar con Supabase al login
  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const syncFromServer = async () => {
      const { data } = await supabase
        .from('carrito_items')
        .select('*')
        .eq('buyer_id', user.id)
        .order('created_at');

      if (cancelled) return;

      if (data && data.length > 0) {
        const localItems = loadLocalCart();
        if (localItems.length > 0) {
          for (const item of localItems) {
            if (cancelled) return;
            await supabase.from('carrito_items').upsert({
              buyer_id: user.id,
              product_id: item.product_id,
              product_name: item.product_name || '',
              product_slug: item.product_slug || '',
              producer_id: item.producer_id || null,
              producer_name: item.producer_name || '',
              image_url: item.image_url || '',
              quantity_kg: item.quantity_kg,
              unit_price: item.unit_price,
              incoterm: item.incoterm,
              incoterm_place: item.incoterm_place,
              notes: item.notes,
            }, { onConflict: 'buyer_id,product_id' });
          }
          if (cancelled) return;
          const { data: merged } = await supabase
            .from('carrito_items')
            .select('*')
            .eq('buyer_id', user.id)
            .order('created_at');
          if (!cancelled && merged) {
            dispatch({ type: 'LOAD', payload: merged.map(serverToCartItem) });
          }
        } else {
          if (!cancelled) {
            dispatch({ type: 'LOAD', payload: data.map(serverToCartItem) });
          }
        }
      } else if (loadLocalCart().length > 0) {
        const localItems = loadLocalCart();
        for (const item of localItems) {
          if (cancelled) return;
          await supabase.from('carrito_items').insert({
            buyer_id: user.id,
            product_id: item.product_id,
            product_name: item.product_name || '',
            product_slug: item.product_slug || '',
            producer_id: item.producer_id || null,
            producer_name: item.producer_name || '',
            image_url: item.image_url || '',
            quantity_kg: item.quantity_kg,
            unit_price: item.unit_price,
            incoterm: item.incoterm,
            incoterm_place: item.incoterm_place,
            notes: item.notes,
          });
        }
      }
    };

    syncFromServer();
    return () => { cancelled = true; };
  }, [user]);

  const addItem = useCallback(async (item) => {
    dispatch({ type: 'ADD_ITEM', payload: item });

    if (user) {
      await supabase.from('carrito_items').upsert({
        buyer_id: user.id,
        product_id: item.product_id,
        product_name: item.product_name,
        product_slug: item.product_slug,
        producer_id: item.producer_id,
        producer_name: item.producer_name,
        image_url: item.image_url,
        quantity_kg: item.quantity_kg,
        unit_price: item.unit_price,
        incoterm: item.incoterm,
        incoterm_place: item.incoterm_place,
        notes: item.notes,
      }, { onConflict: 'buyer_id,product_id' });
    }
  }, [user]);

  const updateItem = useCallback(async (id, updates) => {
    const item = items.find(i => i.id === id);
    dispatch({ type: 'UPDATE_ITEM', payload: { id, ...updates } });

    if (user && item) {
        await supabase.from('carrito_items').update({
          quantity_kg: updates.quantity_kg ?? item.quantity_kg,
          unit_price: updates.unit_price ?? item.unit_price,
          incoterm: updates.incoterm ?? item.incoterm,
          incoterm_place: updates.incoterm_place ?? item.incoterm_place,
          notes: updates.notes ?? item.notes,
          product_name: item.product_name,
          product_slug: item.product_slug,
          producer_id: item.producer_id,
          producer_name: item.producer_name,
          image_url: item.image_url,
        }).eq('buyer_id', user.id).eq('product_id', item.product_id);
    }
  }, [user, items]);

  const removeItem = useCallback(async (id) => {
    const item = items.find(i => i.id === id);
    dispatch({ type: 'REMOVE_ITEM', payload: id });

    if (user && item) {
      await supabase.from('carrito_items')
        .delete()
        .eq('buyer_id', user.id)
        .eq('product_id', item.product_id);
    }
  }, [user, items]);

  const clearCart = useCallback(async () => {
    dispatch({ type: 'CLEAR' });

    if (user) {
      await supabase.from('carrito_items')
        .delete()
        .eq('buyer_id', user.id);
    }
  }, [user]);

  const itemCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity_kg, 0), [items]);
  const itemCountByProducer = useMemo(() => items.reduce((map, i) => {
    const key = i.producer_id || 'unknown';
    map[key] = (map[key] || 0) + i.quantity_kg;
    return map;
  }, {}), [items]);
  const totalUsd = useMemo(() => items.reduce((sum, i) => sum + (i.quantity_kg * i.unit_price), 0), [items]);

  const contextValue = useMemo(() => ({
    items,
    addItem,
    updateItem,
    removeItem,
    clearCart,
    itemCount,
    itemCountByProducer,
    totalUsd,
  }), [items, addItem, updateItem, removeItem, clearCart, itemCount, itemCountByProducer, totalUsd]);

  return (
    <CartContext.Provider value={contextValue}>
      {children}
    </CartContext.Provider>
  );
}

function serverToCartItem(row) {
  return {
    id: row.id,
    product_id: row.product_id,
    product_name: row.product_name || '',
    product_slug: row.product_slug || '',
    producer_id: row.producer_id || '',
    producer_name: row.producer_name || '',
    image_url: row.image_url || '',
    quantity_kg: Number(row.quantity_kg),
    unit_price: Number(row.unit_price),
    incoterm: row.incoterm || 'FOB',
    incoterm_place: row.incoterm_place || '',
    notes: row.notes || '',
  };
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
