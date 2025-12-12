// src/data/vehicleData.js

const currentYear = new Date().getFullYear();
// Gera os anos dos últimos 30 anos (ex: 2025, 2024, ..., 1996)
const YEARS = Array.from({ length: 30 }, (_, i) => (currentYear - i).toString());

const BRANDS = [
    'Fiat', 
    'Volkswagen', 
    'Chevrolet', 
    'Ford', 
    'Toyota', 
    'Honda', 
    'Hyundai', 
    'Renault', 
    'Nissan', 
    'Jeep', 
    'BMW', 
    'Mercedes-Benz', 
    'Audi', 
    'Peugeot', 
    'Citroën'
];

const MODELS_BY_BRAND = {
    'Fiat': ['Uno', 'Palio', 'Argo', 'Mobi', 'Toro', 'Strada', 'Cronos', 'Pulse', 'Fastback'],
    'Volkswagen': ['Gol', 'Polo', 'T-Cross', 'Nivus', 'Saveiro', 'Virtus', 'Amarok', 'Tiguan'],
    'Chevrolet': ['Onix', 'Tracker', 'S10', 'Spin', 'Montana', 'Cruze', 'Equinox'],
    'Ford': ['Ka', 'Ranger', 'EcoSport', 'Territory', 'Maverick', 'Bronco'],
    'Toyota': ['Corolla', 'Hilux', 'SW4', 'Yaris', 'Etios', 'RAV4'],
    'Honda': ['Civic', 'HR-V', 'City', 'Fit', 'CR-V', 'WR-V'],
    'Hyundai': ['HB20', 'Creta', 'Tucson', 'ix35', 'Elantra'],
    'Renault': ['Kwid', 'Sandero', 'Duster', 'Captur', 'Oroch'],
    'Nissan': ['Kicks', 'Versa', 'Frontier', 'Sentra', 'March'],
    'Jeep': ['Renegade', 'Compass', 'Commander', 'Wrangler'],
    'BMW': ['320i', 'X1', 'X3', 'X5', 'Série 3'],
    'Mercedes-Benz': ['Classe A', 'Classe C', 'GLA', 'GLC'],
    'Audi': ['A3', 'A4', 'Q3', 'Q5', 'Q7'],
    'Peugeot': ['208', '2008', '3008', 'Partner'],
    'Citroën': ['C3', 'C4 Cactus', 'Aircross']
};

const SERVICE_TYPES = [
    'Revisão Preventiva',
    'Troca de Óleo',
    'Alinhamento e Balanceamento',
    'Freios',
    'Suspensão',
    'Motor',
    'Ar Condicionado',
    'Sistema Elétrico',
    'Embreagem',
    'Bateria',
    'Pneus',
    'Diagnóstico Geral',
    'Funilaria e Pintura',
    'Vidros e Travas',
    'Outro'
];


const TRANSMISSIONS = ['Manual', 'Automática', 'Automatizada', 'CVT'];

const FUEL_TYPES = ['Gasolina', 'Etanol', 'Flex', 'Diesel', 'Gás (GNV)', 'Elétrico', 'Híbrido'];

export { BRANDS, MODELS_BY_BRAND, SERVICE_TYPES, YEARS, TRANSMISSIONS, FUEL_TYPES };