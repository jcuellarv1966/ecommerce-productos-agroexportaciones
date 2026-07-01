BEGIN;

INSERT INTO buyer_product_interests (
    id, buyer_id, product_category, product_name, priority, 
    estimated_quantity, budget_range, currency, source_url, notes
) VALUES

-- Get buyer IDs for queries
(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Jessica'
), 'agricultural_machinery', 'Agricultural Cultivator', 'high', 5, 
 '5000-8000', 'USD', 'https://tradewheel.com/buyers/requirement-of-agricultural-cultivator/966459', 
 'Durability and efficiency are key considerations.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Juan Minaya'
), 'fertilizers', 'GDM Bio Organic Fertilizer', 'medium', 50, 
 '2000-3000', 'USD', 'https://tradewheel.com/buyers/want-to-buy-gdm-bio-organic-fertilizer-for/800545', 
 'For commercial agricultural use in southern Peru'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Fernando E. Guzmán Liñán'
), 'tractors', '25hp 4WD Mini Farm Tractor', 'high', 4, 
 '8000-12000', 'USD', 'https://tradewheel.com/buyers/looking-for-agricultural-25hp-4wd-mini-farm-tractor/642918', 
 'Model and brand details needed. FOB Callao port.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Hugo Quispe'
), 'tractor_parts', 'Agricultural Tractor Accessories', 'medium', 25, 
 '1000-2000', 'USD', 'https://tradewheel.com/buyers/looking-for-agricultural-tractors/595303', 
 'Variety of parts for existing fleet maintenance'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Jose Luis Sosaya'
), 'irrigation', 'PE Flat Drip Irrigation Pipe', 'high', 100, 
 '3000-4000', 'USD', 'https://tradewheel.com/buyers/looking-for-pe-material-agricultural-flat-drip-irrigation/591716', 
 '0.40m spacing, 6mm thickness, OD 16mm'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Domingo Sánchez Bernal'
), 'rotary_tillers', 'Power Rotary Tiller Cultivator', 'high', 10, 
 '2500-3500', 'USD', 'https://tradewheel.com/buyers/farm-use-tractor-equipment-agricultural-power-rotary-tiller/545084', 
 'CIF Callao port. Multiple units required.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Ricardo Zubiate'
), 'growing_media', 'Planting Application Perlite 3-6mm', 'medium', 200, 
 '1500-2500', 'USD', 'https://tradewheel.com/buyers/interested-in-planting-application-and-3-6mm-size-agricultural/540851', 
 'American company Divisions Contractors import needs.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Luis Enrique Flores Falcon'
), 'new_holland_parts', 'FORD NEW HOLLAND Tractor Parts', 'medium', 15, 
 '2000-3000', 'USD', 'https://tradewheel.com/buyers/tractors-use-and-tractor-spare-parts-product-name/533282', 
 'Ford New Holland models, specific parts required.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Sebass Velasquez'
), 'used_equipment', '2003 New Holland TM 155 Tractor', 'medium', 1, 
 '3000-4000', 'USD', 'https://tradewheel.com/buyers/2003-year-and-new-holland-make-new-holland/533311', 
 'Used equipment in good condition required.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'David Angulo'
), 'cnh_parts', 'CASE IH New Holland Gear Pump', 'medium', 8, 
 '800-1200', 'USD', 'https://tradewheel.com/buyers/cnh-tractor-parts-gear-pump-for-case-ih/533245', 
 'GEAR-1200 model for harvester equipment.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Herber Paul Morales Ancco'
), 'wheel_tractors', 'Professional Mini Farm Tractor', 'high', 6, 
 '6000-8000', 'USD', 'https://tradewheel.com/buyers/high-quality-and-good-price-professional-mini-farm/533342', 
 '2WD, 11.8KW, ISO9001 certified.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Jean Paz'
), 'cultivators', 'Green Machine Weeder Cultivator', 'medium', 12, 
 '500-800', 'USD', 'https://tradewheel.com/buyers/agriculture-machinery-equipment-the-green-machine-weeder-cultivator/533250', 
 'Gasoline powered, 1250W, 1-year warranty.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Marcos Gonzales'
), 'large_tractors', '100-150hp Wheel Tractor', 'high', 5, 
 '15000-25000', 'USD', 'https://tradewheel.com/buyers/100hp-110hp-120hp-135hp-150hp-tractor-for-agriculture/508529', 
 '4WD, gear drive, CE certified.'),

(gen_random_uuid(), (
    SELECT id FROM profiles WHERE full_name = 'Joel Rodriguez'
), 'spray_equipment', 'High Pressure Pump Sprayer', 'medium', 8, 
 '1200-1800', 'USD', 'https://tradewheel.com/buyers/pump-sprayer-type-and-agriculture-usage-high-pressure/250545', 
 '1.5L sprayer for crop protection applications.');

COMMIT;