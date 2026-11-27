export const AREAS = [
  'ADC',
  'Bulla Adaan',
  'Bulla Iftin',
  'Bulla Medina',
  'Bulla Mzuri',
  'Bulla Rig',
  'County Referral Hospital',
  'Galbet',
  'Garissa Township',
  'Garissa University',
  'Iftin',
  'Industrial Area',
  'Mashalani',
  'Modika',
  'Mororo',
  'Nomad',
  'Police Line',
  'Sankuri',
  'Soko Mugdi',
  'Waberi',
];

export const REQUEST_STATUSES = ['pending', 'assigned', 'on_the_way', 'collected', 'completed'];

export const NEXT_STATUS = {
  assigned: 'on_the_way',
  on_the_way: 'collected',
  collected: 'completed',
};

export const STATUS_LABEL = {
  pending: 'Pending',
  assigned: 'Assigned',
  on_the_way: 'Worker on the way',
  collected: 'Waste collected',
  completed: 'Completed',
};

export const PRICE_SEED = [
  { name: 'Household waste', description: 'Everyday waste from homes.', unit: 'bag', price: 200 },
  { name: 'Shop waste', description: 'Packaging and daily waste from shops.', unit: 'bag', price: 350 },
  { name: 'Market waste', description: 'Mixed waste from market stalls.', unit: 'bag', price: 300 },
  { name: 'Plastic waste', description: 'Bottles, bags, and other plastics.', unit: 'bag', price: 150 },
  { name: 'Organic waste', description: 'Food scraps and biodegradable waste.', unit: 'bag', price: 180 },
  { name: 'Garden waste', description: 'Leaves, branches, and yard trimmings.', unit: 'load', price: 400 },
  { name: 'Commercial waste', description: 'Waste from offices, hotels, and businesses.', unit: 'load', price: 700 },
  { name: 'Construction rubble', description: 'Small loads of inert building waste.', unit: 'load', price: 1200 },
];
