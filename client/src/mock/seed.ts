import type { DbState, Medicine, Pharmacy, StockItem, User } from './types';

// ---------- helpers ----------
const id = (n: number): string => String(n);
const now = (): string => new Date().toISOString();

// ---------- 20 Egyptian medicines (some need a prescription) ----------
type MedicineRow = Pick<
  Medicine,
  'nameAr' | 'nameEn' | 'activeIngredient' | 'categoryAr' | 'categoryEn' | 'rxRequired'
> & { desc: string };

const medicineRows: MedicineRow[] = [
  { nameAr: 'بانادول', nameEn: 'Panadol', activeIngredient: 'Paracetamol', categoryAr: 'مسكنات ألم', categoryEn: 'Painkillers', rxRequired: false, desc: '' },
  { nameAr: 'بانادول إكسترا', nameEn: 'Panadol Extra', activeIngredient: 'Paracetamol + Caffeine', categoryAr: 'مسكنات ألم', categoryEn: 'Painkillers', rxRequired: false, desc: '' },
  { nameAr: 'بروفين', nameEn: 'Brufen', activeIngredient: 'Ibuprofen', categoryAr: 'مسكنات ألم', categoryEn: 'Painkillers', rxRequired: false, desc: '' },
  { nameAr: 'كاتافلام', nameEn: 'Cataflam', activeIngredient: 'Diclofenac Potassium', categoryAr: 'مسكنات ألم', categoryEn: 'Painkillers', rxRequired: false, desc: '' },
  { nameAr: 'فولتارين إيمولجيت', nameEn: 'Voltaren Emulgel', activeIngredient: 'Diclofenac', categoryAr: 'مسكنات ألم', categoryEn: 'Painkillers', rxRequired: false, desc: '' },
  { nameAr: 'دورفلكس', nameEn: 'Dorflex', activeIngredient: 'Orphenadrine + Paracetamol', categoryAr: 'مسكنات ألم', categoryEn: 'Painkillers', rxRequired: false, desc: '' },
  { nameAr: 'أوجمنتين 625', nameEn: 'Augmentin 625', activeIngredient: 'Amoxicillin + Clavulanic Acid', categoryAr: 'مضادات حيوية', categoryEn: 'Antibiotics', rxRequired: true, desc: '' },
  { nameAr: 'أموكسيل 500', nameEn: 'Amoxil 500', activeIngredient: 'Amoxicillin', categoryAr: 'مضادات حيوية', categoryEn: 'Antibiotics', rxRequired: true, desc: '' },
  { nameAr: 'سيبروكسين 500', nameEn: 'Ciproxin 500', activeIngredient: 'Ciprofloxacin', categoryAr: 'مضادات حيوية', categoryEn: 'Antibiotics', rxRequired: true, desc: '' },
  { nameAr: 'فاجيل 400', nameEn: 'Flagyl 400', activeIngredient: 'Metronidazole', categoryAr: 'مضادات حيوية', categoryEn: 'Antibiotics', rxRequired: true, desc: '' },
  { nameAr: 'زيرتك', nameEn: 'Zyrtec', activeIngredient: 'Cetirizine', categoryAr: 'حساسية', categoryEn: 'Allergy', rxRequired: false, desc: '' },
  { nameAr: 'كلاريتين', nameEn: 'Claritin', activeIngredient: 'Loratadine', categoryAr: 'حساسية', categoryEn: 'Allergy', rxRequired: false, desc: '' },
  { nameAr: 'كونكور 5', nameEn: 'Concor 5', activeIngredient: 'Bisoprolol', categoryAr: 'قلب وضغط', categoryEn: 'Heart & BP', rxRequired: true, desc: '' },
  { nameAr: 'جلوكوفاج 850', nameEn: 'Glucophage 850', activeIngredient: 'Metformin', categoryAr: 'سكري', categoryEn: 'Diabetes', rxRequired: true, desc: '' },
  { nameAr: 'لاسكس 40', nameEn: 'Lasix 40', activeIngredient: 'Furosemide', categoryAr: 'قلب وضغط', categoryEn: 'Heart & BP', rxRequired: true, desc: '' },
  { nameAr: 'فنتولين بخاخ', nameEn: 'Ventolin Inhaler', activeIngredient: 'Salbutamol', categoryAr: 'ربو', categoryEn: 'Asthma', rxRequired: true, desc: '' },
  { nameAr: 'نيكسوم 40', nameEn: 'Nexium 40', activeIngredient: 'Esomeprazole', categoryAr: 'جهاز هضمي', categoryEn: 'Digestive', rxRequired: false, desc: '' },
  { nameAr: 'أنتينال 200', nameEn: 'Antinal 200', activeIngredient: 'Nifuroxazide', categoryAr: 'جهاز هضمي', categoryEn: 'Digestive', rxRequired: false, desc: '' },
  { nameAr: 'بوسكان', nameEn: 'Buscopan', activeIngredient: 'Hyoscine', categoryAr: 'جهاز هضمي', categoryEn: 'Digestive', rxRequired: false, desc: '' },
  { nameAr: 'نيزورال كريم', nameEn: 'Nizoral Cream', activeIngredient: 'Ketoconazole', categoryAr: 'جلدية', categoryEn: 'Skin', rxRequired: false, desc: '' },
];

// ---------- 6 Cairo-area pharmacies (fake names/phones, real-looking coords) ----------
const pharmacyRows: Array<Pick<Pharmacy, 'nameAr' | 'nameEn' | 'address' | 'phone' | 'hours' | 'lat' | 'lng'>> = [
  { nameAr: 'صيدلية النيل الأزرق', nameEn: 'Nile Blue Pharmacy', address: 'Talaat Harb St, Downtown, Cairo', phone: '010 0000 1111', hours: '9:00-23:00', lat: 30.0444, lng: 31.2357 },
  { nameAr: 'صيدلية الفردوس', nameEn: 'Firdous Pharmacy', address: '26th of July St, Zamalek, Cairo', phone: '010 0000 2222', hours: '24 hours', lat: 30.0626, lng: 31.2197 },
  { nameAr: 'صيدلية الشروق', nameEn: 'Shorouk Pharmacy', address: 'Bakr El Shaddy St, Heliopolis, Cairo', phone: '010 0000 3333', hours: '8:00-24:00', lat: 30.0867, lng: 31.3244 },
  { nameAr: 'صيدلية النور', nameEn: 'Noor Pharmacy', address: 'Abbas El Akkad St, Nasr City, Cairo', phone: '010 0000 4444', hours: '9:00-23:30', lat: 30.0561, lng: 31.3516 },
  { nameAr: 'صيدلية المهندسين', nameEn: 'Engineers Pharmacy', address: 'Tahrir St, Dokki, Giza', phone: '010 0000 5555', hours: '24 hours', lat: 30.0388, lng: 31.2119 },
  { nameAr: 'صيدلية الوادي', nameEn: 'Wadi Pharmacy', address: 'Street 9, Maadi, Cairo', phone: '010 0000 6666', hours: '8:30-23:00', lat: 29.9602, lng: 31.2570 },
];

// Demo accounts (password is intentionally simple — the UI warns about this).
export const DEMO_PATIENT_EMAIL = 'patient@demo.com';
export const DEMO_PHARMACY_EMAIL = 'pharmacy@demo.com';
export const DEMO_PASSWORD = 'Demo1234!';

/** Builds a fresh in-memory database (same shape every time, stable ids). */
export function buildSeedDb(): DbState {
  const createdAt = now();

  const users: User[] = [
    { id: id(1), name: 'Demo Patient', email: DEMO_PATIENT_EMAIL, password: DEMO_PASSWORD, role: 'patient', createdAt },
    { id: id(2), name: 'Demo Pharmacy Owner', email: DEMO_PHARMACY_EMAIL, password: DEMO_PASSWORD, role: 'pharmacy', createdAt },
  ];

  const pharmacies: Pharmacy[] = pharmacyRows.map((p, i) => ({
    id: id(i + 1),
    // Demo pharmacy #1 is owned by the demo pharmacy account (id 2).
    // The other five get extra owner accounts so each has a unique owner.
    ownerUserId: i === 0 ? id(2) : id(users.length + i),
    ...p,
  }));

  // Extra owners for pharmacies 2..6
  for (let i = 1; i < pharmacyRows.length; i++) {
    users.push({
      id: id(users.length + 1),
      name: `Owner ${pharmacyRows[i].nameEn}`,
      email: `owner${i + 1}@demo.com`,
      password: DEMO_PASSWORD,
      role: 'pharmacy',
      createdAt,
    });
  }

  const medicines: Medicine[] = medicineRows.map((m, i) => ({
    id: id(i + 1),
    nameAr: m.nameAr,
    nameEn: m.nameEn,
    activeIngredient: m.activeIngredient,
    categoryAr: m.categoryAr,
    categoryEn: m.categoryEn,
    rxRequired: m.rxRequired,
    description: m.desc,
  }));

  // Varied stock: deterministic prices/quantities; a few zeros for "out of stock".
  const stock: StockItem[] = [];
  for (let ph = 1; ph <= pharmacies.length; ph++) {
    for (let med = 1; med <= medicines.length; med++) {
      const price = Number((10 + ((ph * 7 + med * 13) % 90) + 0.99).toFixed(2));
      let quantity = (ph * 3 + med * 5) % 25;
      if ((ph + med) % 11 === 0) quantity = 0;
      stock.push({
        id: `${ph}-${med}`,
        pharmacyId: id(ph),
        medicineId: id(med),
        price,
        quantity,
        updatedAt: createdAt,
      });
    }
  }

  return { users, pharmacies, medicines, stock, reservations: [] };
}
