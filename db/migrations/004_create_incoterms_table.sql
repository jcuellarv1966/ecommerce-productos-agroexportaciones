-- Migration: create incoterms catalog table
CREATE TABLE incoterms (
    code VARCHAR(5) PRIMARY KEY,   -- EXW, FOB, CIF, DDP, etc.
    description TEXT NOT NULL
);

INSERT INTO incoterms (code, description) VALUES
    ('EXW','Ex Works – el comprador asume todos los costos y riesgos desde la fábrica del vendedor'),
    ('FOB','Free On Board – el vendedor entrega la mercancía a bordo del buque designado'),
    ('CIF','Cost, Insurance and Freight – el vendedor paga coste, seguro y flete hasta el puerto de destino'),
    ('DDP','Delivered Duty Paid – el vendedor asume todos los costos, incluyendo aranceles, hasta la puerta del comprador');
