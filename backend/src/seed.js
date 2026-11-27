import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { WastePrice } from './models/WastePrice.js';
import { PRICE_SEED } from './constants.js';

const DEMO = [
  {
    name: 'County Admin',
    email: 'admin@safisha.co.ke',
    phone: '254710000001',
    role: 'admin',
    area: 'Garissa Township',
    password: 'Admin@123',
  },
  {
    name: 'Yusuf Abdi',
    email: 'worker@safisha.co.ke',
    phone: '254710000002',
    role: 'worker',
    area: 'Garissa Township',
    password: 'Worker@123',
  },
  {
    name: 'Amina Hassan',
    email: 'amina@safisha.co.ke',
    phone: '254710000003',
    role: 'resident',
    area: 'Bulla Iftin',
    password: 'Resident@123',
  },
];

export async function seed() {
  if ((await User.countDocuments()) === 0) {
    const users = await Promise.all(
      DEMO.map(async (person) => ({
        name: person.name,
        email: person.email,
        phone: person.phone,
        role: person.role,
        area: person.area,
        password: await bcrypt.hash(person.password, 10),
      }))
    );
    await User.insertMany(users);
    console.log('Seeded demo accounts:');
    console.log('  Administrator  admin@safisha.co.ke   Admin@123');
    console.log('  Worker         worker@safisha.co.ke  Worker@123');
    console.log('  Resident       amina@safisha.co.ke   Resident@123');
  }
  if ((await WastePrice.countDocuments()) === 0) {
    await WastePrice.insertMany(PRICE_SEED);
    console.log('Seeded waste collection prices');
  }
}
