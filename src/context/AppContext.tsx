import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  Role,
  User,
  UserAccount,
  Doctor,
  Product,
  TimeSlot,
  Appointment,
  Prescription,
  CartItem,
  Order,
  PatientReview,
  AppointmentStatus,
  OrderStatus
} from '../types';
import {
  INITIAL_ACCOUNTS,
  INITIAL_DOCTORS,
  INITIAL_PRODUCTS,
  INITIAL_SLOTS,
  INITIAL_APPOINTMENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_ORDERS,
  INITIAL_REVIEWS
} from '../data/mockData';
import {
  collection,
  onSnapshot,
  setDoc,
  doc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import {
  db,
  auth,
  googleProvider,
  handleFirestoreError,
  OperationType
} from '../lib/firebase';
import { normalizeFirestoreData } from '../lib/dateFormat';
import {
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged
} from 'firebase/auth';

interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface AppContextType {
  currentUser: User;
  currentRole: Role;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  signInWithGoogle: () => Promise<{ success: boolean; message: string }>;
  signUpWithEmail: (data: { name: string; email: string; password?: string; phone: string; age?: number; gender?: 'Male' | 'Female' | 'Other' }) => Promise<{ success: boolean; message: string }>;
  signInWithEmail: (email: string, password?: string) => Promise<{ success: boolean; message: string }>;
  signOutUser: () => Promise<void>;
  accounts: UserAccount[];
  login: (loginId: string, password: string, expectedRole?: Role) => { success: boolean; message: string; role?: Role };
  registerAccount: (accountData: Omit<UserAccount, 'id' | 'dateCreated'>) => { success: boolean; message: string; account?: UserAccount };
  logout: () => void;
  adminCreateAccount: (accountData: Omit<UserAccount, 'id' | 'dateCreated'>) => { success: boolean; message: string; account?: UserAccount };
  adminDeleteAccount: (accountId: string) => void;
  resetPassword: (accountId: string, newPassword: string) => void;
  updateProfile: (accountId: string, updates: Partial<UserAccount>) => void;
  switchRole: (role: Role) => void;
  doctors: Doctor[];
  addDoctor: (doctor: Doctor) => void;
  updateDoctor: (doctor: Doctor) => void;
  slots: TimeSlot[];
  appointments: Appointment[];
  bookAppointment: (data: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => { success: boolean; message: string };
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  assignDoctorToAppointment: (appointmentId: string, doctorId: string) => void;
  prescriptions: Prescription[];
  createPrescription: (data: Omit<Prescription, 'id'>) => void;
  products: Product[];
  addProduct: (product: Product) => void;
  updateProductStock: (id: string, newStock: number) => void;
  updateProductPrice: (id: string, newPrice: number) => void;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: { subtotal: number; lensTotal: number; total: number; itemCount: number };
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  orders: Order[];
  placeOrder: (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'orderStatus'>) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  reviews: PatientReview[];
  addReview: (review: Omit<PatientReview, 'id' | 'date' | 'approved'>) => void;
  moderateReview: (id: string, approved: boolean, featured?: boolean) => void;
  // Modal states
  activeModal: string | null;
  setActiveModal: (modal: string | null) => void;
  selectedProduct: Product | null;
  setSelectedProduct: (product: Product | null) => void;
  selectedAppointmentForRx: Appointment | null;
  setSelectedAppointmentForRx: (apt: Appointment | null) => void;
  activeView: 'home' | 'catalogue' | 'appointments' | 'assistant' | 'doctor-portal' | 'admin-panel' | 'patient-portal';
  setActiveView: (view: 'home' | 'catalogue' | 'appointments' | 'assistant' | 'doctor-portal' | 'admin-panel' | 'patient-portal') => void;
  toast: ToastNotification | null;
  showToast: (type: 'success' | 'info' | 'warning' | 'error', title: string, message: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const safeGetStorage = <T,>(key: string, fallback: T): T => {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const saved = localStorage.getItem(key);
    if (!saved) return fallback;
    const parsed = JSON.parse(saved);
    if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
};

const safeSetStorage = (key: string, value: unknown): void => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage errors (e.g. storage disabled or quota exceeded)
  }
};

const stripUndefined = <T,>(value: T): T => {
  if (Array.isArray(value)) {
    return value.map(item => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null) {
      return value;
    }
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
};

const resolveProductWithAssets = (p: Product): Product => {
  const base = INITIAL_PRODUCTS.find(ip => ip.id === p.id);
  if (!base) return p;
  const hasBundledOrMissingImage =
    !p.image || p.image.startsWith('/src/') || p.image.startsWith('/assets/');
  const image = hasBundledOrMissingImage ? base.image : p.image;
  const galleryImages =
    !Array.isArray(p.galleryImages) ||
    p.galleryImages.length === 0 ||
    p.galleryImages.some(img => !img || img.startsWith('/src/') || img.startsWith('/assets/'))
      ? base.galleryImages
      : p.galleryImages;
  return { ...p, image, galleryImages };
};

const SHIFT_ORDER: Record<TimeSlot['shift'], number> = {
  Morning: 0,
  Afternoon: 1,
  Evening: 2
};

const sortSlots = (list: TimeSlot[]): TimeSlot[] =>
  [...list].sort((a, b) => {
    const shiftDiff = (SHIFT_ORDER[a.shift] ?? 9) - (SHIFT_ORDER[b.shift] ?? 9);
    if (shiftDiff !== 0) return shiftDiff;
    return a.id.localeCompare(b.id);
  });

const getTimestampMs = (val?: string): number => {
  if (!val) return 0;
  const ms = Date.parse(val);
  return Number.isNaN(ms) ? 0 : ms;
};

const normalizeDoctorRecord = (d: Doctor): Doctor =>
  d.id === 'doc-4' && d.name === 'Dr. Arvind Singh'
    ? { ...d, name: 'Dr. Jairaj Shah' }
    : d;

const normalizeAccountRecord = (a: UserAccount): UserAccount =>
  a.id === 'doc-4' && (a.name === 'Dr. Arvind Singh' || a.loginId === 'doc_arvind')
    ? { ...a, loginId: 'doc_jairaj', name: 'Dr. Jairaj Shah', email: 'jairaj.shah@eyeclinic.org' }
    : a;

const writeFirestoreDoc = (
  colName: string,
  id: string,
  data: Record<string, unknown>,
  merge = true
): Promise<void> => {
  const payload = stripUndefined({
    ...data,
    updatedAt: serverTimestamp()
  });
  return setDoc(doc(db, colName, id), payload, { merge }).catch(err => {
    handleFirestoreError(err, OperationType.WRITE, `${colName}/${id}`);
  });
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Accounts with Login ID & Password
  const [accounts, setAccounts] = useState<UserAccount[]>(() => {
    const saved = safeGetStorage('eyeclinic_accounts_v8', INITIAL_ACCOUNTS);
    const existingIds = new Set(saved.map(a => a.id));
    const missingDefaults = INITIAL_ACCOUNTS.filter(a => !existingIds.has(a.id));
    const merged = [...saved, ...missingDefaults];
    return merged.map(a =>
      a.id === 'doc-4' && (a.name === 'Dr. Arvind Singh' || a.loginId === 'doc_arvind')
        ? { ...a, loginId: 'doc_jairaj', name: 'Dr. Jairaj Shah', email: 'jairaj.shah@eyeclinic.org' }
        : a
    );
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => 
    safeGetStorage('eyeclinic_auth_session_v9', false)
  );

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedUser = safeGetStorage<UserAccount | null>('eyeclinic_active_user_v8', null);
    if (savedUser) return savedUser;
    const initialPatient = INITIAL_ACCOUNTS.find(a => a.role === 'patient') || INITIAL_ACCOUNTS[0];
    return initialPatient;
  });

  const [currentRole, setCurrentRole] = useState<Role>(() => {
    const savedUser = safeGetStorage<UserAccount | null>('eyeclinic_active_user_v8', null);
    return savedUser ? savedUser.role : 'patient';
  });

  const [activeView, setActiveView] = useState<'home' | 'catalogue' | 'appointments' | 'assistant' | 'doctor-portal' | 'admin-panel' | 'patient-portal'>(() => {
    const savedAuth = safeGetStorage('eyeclinic_auth_session_v9', false);
    const savedUser = safeGetStorage<UserAccount | null>('eyeclinic_active_user_v8', null);
    if (savedAuth && savedUser) {
      if (savedUser.role === 'doctor') return 'doctor-portal';
      if (savedUser.role === 'admin') return 'admin-panel';
      return 'patient-portal';
    }
    return 'patient-portal';
  });

  // Core collections initialized with persistence support (v7 versioning)
  const [doctors, setDoctors] = useState<Doctor[]>(() => {
    const saved = safeGetStorage('eyeclinic_doctors_v7', INITIAL_DOCTORS);
    return saved.map(d =>
      d.id === 'doc-4' && d.name === 'Dr. Arvind Singh' ? { ...d, name: 'Dr. Jairaj Shah' } : d
    );
  });

  const [slots, setSlots] = useState<TimeSlot[]>(() => 
    safeGetStorage('eyeclinic_slots_v7', INITIAL_SLOTS)
  );

  const [appointments, setAppointments] = useState<Appointment[]>(() => 
    safeGetStorage('eyeclinic_appointments_v7', INITIAL_APPOINTMENTS)
  );

  const [prescriptions, setPrescriptions] = useState<Prescription[]>(() => 
    safeGetStorage('eyeclinic_prescriptions_v7', INITIAL_PRESCRIPTIONS)
  );

  const [products, setProducts] = useState<Product[]>(() => 
    safeGetStorage('eyeclinic_products_v7', INITIAL_PRODUCTS)
  );

  const [cart, setCart] = useState<CartItem[]>(() => 
    safeGetStorage('eyeclinic_cart_v7', [])
  );

  const [wishlist, setWishlist] = useState<string[]>(() => 
    safeGetStorage('eyeclinic_wishlist_v7', ['prod-1', 'prod-4'])
  );

  const [orders, setOrders] = useState<Order[]>(() => 
    safeGetStorage('eyeclinic_orders_v7', INITIAL_ORDERS)
  );

  const [reviews, setReviews] = useState<PatientReview[]>(() => 
    safeGetStorage('eyeclinic_reviews_v7', INITIAL_REVIEWS)
  );

  // Modal controls
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedAppointmentForRx, setSelectedAppointmentForRx] = useState<Appointment | null>(null);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const seededCollectionsRef = useRef<Set<string>>(new Set());

  // Sync to local storage
  useEffect(() => {
    safeSetStorage('eyeclinic_doctors_v7', doctors);
  }, [doctors]);

  useEffect(() => {
    safeSetStorage('eyeclinic_slots_v7', slots);
  }, [slots]);

  useEffect(() => {
    safeSetStorage('eyeclinic_appointments_v7', appointments);
  }, [appointments]);

  useEffect(() => {
    safeSetStorage('eyeclinic_prescriptions_v7', prescriptions);
  }, [prescriptions]);

  useEffect(() => {
    safeSetStorage('eyeclinic_products_v7', products);
  }, [products]);

  useEffect(() => {
    safeSetStorage('eyeclinic_cart_v7', cart);
  }, [cart]);

  useEffect(() => {
    safeSetStorage('eyeclinic_wishlist_v7', wishlist);
  }, [wishlist]);

  useEffect(() => {
    safeSetStorage('eyeclinic_orders_v7', orders);
  }, [orders]);

  useEffect(() => {
    safeSetStorage('eyeclinic_reviews_v7', reviews);
  }, [reviews]);

  useEffect(() => {
    safeSetStorage('eyeclinic_accounts_v8', accounts);
  }, [accounts]);

  useEffect(() => {
    safeSetStorage('eyeclinic_active_user_v8', currentUser);
  }, [currentUser]);

  useEffect(() => {
    safeSetStorage('eyeclinic_auth_session_v9', isAuthenticated);
  }, [isAuthenticated]);

  // Real-time Firestore synchronizers for all 8 clinic collections
  useEffect(() => {
    const defaultAccountIds = new Set(INITIAL_ACCOUNTS.map(a => a.id));

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snapshot) => {
        const docs = snapshot.docs.map(d => normalizeFirestoreData(d.data() as Record<string, any>));
        const hasAnyDefaultAccount = docs.some(d => defaultAccountIds.has(d.id));

        if ((snapshot.empty || !hasAnyDefaultAccount) && !seededCollectionsRef.current.has('users')) {
          seededCollectionsRef.current.add('users');
          INITIAL_ACCOUNTS.forEach(acc => {
            void writeFirestoreDoc('users', acc.id, {
              ...acc,
              dateJoined: acc.dateCreated
            });
          });
        }

        if (!snapshot.empty) {
          setAccounts(prev => {
            const prevById = new Map(prev.map(a => [a.id, a]));
            const syncedMap = new Map<string, UserAccount>();

            // Keep unseeded defaults locally until Firestore confirms them
            if (!hasAnyDefaultAccount) {
              INITIAL_ACCOUNTS.forEach(acc => syncedMap.set(acc.id, acc));
            }

            docs.forEach(raw => {
              const id = String(raw.id || '');
              if (!id) return;
              const existing = prevById.get(id) || INITIAL_ACCOUNTS.find(a => a.id === id);
              const merged = normalizeAccountRecord({
                ...(existing || {}),
                ...raw,
                id,
                loginId: String(raw.loginId || existing?.loginId || raw.email || id),
                password: String(raw.password ?? existing?.password ?? ''),
                name: String(raw.name || existing?.name || 'User'),
                email: String(raw.email || existing?.email || ''),
                phone: String(raw.phone || existing?.phone || ''),
                role: (raw.role || existing?.role || 'patient') as Role,
                dateCreated: String(raw.dateCreated || raw.dateJoined || existing?.dateCreated || new Date().toISOString())
              });
              syncedMap.set(id, merged);
            });

            return Array.from(syncedMap.values()).sort(
              (a, b) => getTimestampMs(b.dateCreated) - getTimestampMs(a.dateCreated)
            );
          });
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'users');
      }
    );

    const unsubDoctors = onSnapshot(
      collection(db, 'doctors'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededCollectionsRef.current.has('doctors')) {
            seededCollectionsRef.current.add('doctors');
            INITIAL_DOCTORS.forEach(doctorItem => {
              void writeFirestoreDoc('doctors', doctorItem.id, doctorItem as unknown as Record<string, unknown>);
            });
          }
          return;
        }
        const list = snapshot.docs.map(docSnap =>
          normalizeDoctorRecord(normalizeFirestoreData(docSnap.data() as Doctor))
        );
        list.sort((a, b) => a.id.localeCompare(b.id));
        setDoctors(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'doctors');
      }
    );

    const unsubSlots = onSnapshot(
      collection(db, 'slots'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededCollectionsRef.current.has('slots')) {
            seededCollectionsRef.current.add('slots');
            INITIAL_SLOTS.forEach(slotItem => {
              void writeFirestoreDoc('slots', slotItem.id, slotItem as unknown as Record<string, unknown>);
            });
          }
          return;
        }
        const list = snapshot.docs.map(docSnap =>
          normalizeFirestoreData(docSnap.data() as TimeSlot)
        );
        setSlots(sortSlots(list));
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'slots');
      }
    );

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededCollectionsRef.current.has('products')) {
            seededCollectionsRef.current.add('products');
            INITIAL_PRODUCTS.forEach(productItem => {
              void writeFirestoreDoc('products', productItem.id, productItem as unknown as Record<string, unknown>);
            });
          }
          return;
        }
        const list = snapshot.docs.map(docSnap =>
          resolveProductWithAssets(normalizeFirestoreData(docSnap.data() as Product))
        );
        list.sort((a, b) => a.id.localeCompare(b.id));
        setProducts(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'products');
      }
    );

    const unsubAppointments = onSnapshot(
      collection(db, 'appointments'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededCollectionsRef.current.has('appointments')) {
            seededCollectionsRef.current.add('appointments');
            INITIAL_APPOINTMENTS.forEach(apt => {
              void writeFirestoreDoc('appointments', apt.id, apt as unknown as Record<string, unknown>);
            });
          }
          return;
        }
        const list = snapshot.docs.map(docSnap =>
          normalizeFirestoreData(docSnap.data() as Appointment)
        );
        list.sort(
          (a, b) =>
            (getTimestampMs(b.createdAt) || getTimestampMs(b.date)) -
            (getTimestampMs(a.createdAt) || getTimestampMs(a.date))
        );
        setAppointments(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'appointments');
      }
    );

    const unsubPrescriptions = onSnapshot(
      collection(db, 'prescriptions'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededCollectionsRef.current.has('prescriptions')) {
            seededCollectionsRef.current.add('prescriptions');
            INITIAL_PRESCRIPTIONS.forEach(rx => {
              void writeFirestoreDoc('prescriptions', rx.id, rx as unknown as Record<string, unknown>);
            });
          }
          return;
        }
        const list = snapshot.docs.map(docSnap =>
          normalizeFirestoreData(docSnap.data() as Prescription)
        );
        list.sort(
          (a, b) =>
            getTimestampMs((b as Prescription & { createdAt?: string }).createdAt || b.date) -
            getTimestampMs((a as Prescription & { createdAt?: string }).createdAt || a.date)
        );
        setPrescriptions(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'prescriptions');
      }
    );

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededCollectionsRef.current.has('orders')) {
            seededCollectionsRef.current.add('orders');
            INITIAL_ORDERS.forEach(ord => {
              void writeFirestoreDoc('orders', ord.id, ord as unknown as Record<string, unknown>);
            });
          }
          return;
        }
        const list = snapshot.docs.map(docSnap => {
          const normalized = normalizeFirestoreData(docSnap.data() as Order);
          return {
            ...normalized,
            items: Array.isArray(normalized.items)
              ? normalized.items.map(it => ({
                  ...it,
                  product: resolveProductWithAssets(it.product)
                }))
              : []
          };
        });
        list.sort((a, b) => getTimestampMs(b.createdAt) - getTimestampMs(a.createdAt));
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'orders');
      }
    );

    const unsubReviews = onSnapshot(
      collection(db, 'reviews'),
      (snapshot) => {
        if (snapshot.empty) {
          if (!seededCollectionsRef.current.has('reviews')) {
            seededCollectionsRef.current.add('reviews');
            INITIAL_REVIEWS.forEach(rev => {
              void writeFirestoreDoc('reviews', rev.id, rev as unknown as Record<string, unknown>);
            });
          }
          return;
        }
        const list = snapshot.docs.map(docSnap =>
          normalizeFirestoreData(docSnap.data() as PatientReview)
        );
        list.sort((a, b) => getTimestampMs(b.date) - getTimestampMs(a.date));
        setReviews(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, 'reviews');
      }
    );

    return () => {
      unsubUsers();
      unsubDoctors();
      unsubSlots();
      unsubProducts();
      unsubAppointments();
      unsubPrescriptions();
      unsubOrders();
      unsubReviews();
    };
  }, []);

  const showToast = (type: 'success' | 'info' | 'warning' | 'error', title: string, message: string) => {
    setToast({
      id: Math.random().toString(36).substring(2, 9),
      type,
      title,
      message
    });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Authentication: Login with Login ID and Password
  const login = (loginId: string, pass: string, expectedRole?: Role): { success: boolean; message: string; role?: Role } => {
    const cleanId = loginId.trim().toLowerCase();
    const found = accounts.find(a => {
      const idMatches = a.loginId.toLowerCase() === cleanId || a.email.toLowerCase() === cleanId;
      if (!idMatches) return false;
      if (a.password === pass) return true;
      if (a.loginId.toLowerCase() === 'admin_master' && a.password === 'admin123' && pass === 'master@123') {
        return true;
      }
      if (a.role === 'doctor' && a.password === 'doctor123' && pass === 'doctor@123') {
        return true;
      }
      if (a.role === 'patient' && a.password === 'patient123' && pass === 'patient@123') {
        return true;
      }
      return false;
    });

    if (!found) {
      showToast('error', 'Login Failed', 'Invalid Login ID or Password. Please check credentials.');
      return { success: false, message: 'Invalid Login ID or Password. Please check your credentials.' };
    }

    if (expectedRole && found.role !== expectedRole) {
      const roleLabel = found.role.charAt(0).toUpperCase() + found.role.slice(1);
      const expectedLabel = expectedRole.charAt(0).toUpperCase() + expectedRole.slice(1);
      const msg = `These credentials belong to a ${roleLabel} account. Switch to the ${roleLabel} tab instead of ${expectedLabel}.`;
      showToast('warning', 'Wrong Portal Selected', msg);
      return { success: false, message: msg };
    }

    setCurrentUser(found);
    setCurrentRole(found.role);
    setIsAuthenticated(true);
    safeSetStorage('eyeclinic_active_user_v8', found);
    safeSetStorage('eyeclinic_auth_session_v9', true);

    if (found.role === 'patient') {
      setActiveView('patient-portal');
    } else if (found.role === 'doctor') {
      setActiveView('doctor-portal');
    } else if (found.role === 'admin') {
      setActiveView('admin-panel');
    }

    showToast('success', 'Signed In', `Logged in as ${found.name} (${found.role.toUpperCase()})`);
    return { success: true, message: `Welcome back, ${found.name}!`, role: found.role };
  };

  // Authentication: Create Account / Register with Login ID & Password
  const registerAccount = (
    accountData: Omit<UserAccount, 'id' | 'dateCreated'>
  ): { success: boolean; message: string; account?: UserAccount } => {
    const cleanId = accountData.loginId.trim().toLowerCase();
    if (!cleanId) {
      return { success: false, message: 'Login ID is required.' };
    }
    if (!accountData.password || accountData.password.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters long.' };
    }

    const exists = accounts.some(a => a.loginId.toLowerCase() === cleanId);
    if (exists) {
      return { success: false, message: `The Login ID "${accountData.loginId}" is already taken. Please choose another.` };
    }

    const nowIso = new Date().toISOString();
    const newAccount: UserAccount = {
      ...accountData,
      id: `${accountData.role}-${Date.now().toString().slice(-6)}`,
      loginId: accountData.loginId.trim(),
      dateCreated: nowIso
    };

    setAccounts(prev => [newAccount, ...prev]);

    // If registered as doctor, ensure doctor profile exists in roster & Firestore
    if (newAccount.role === 'doctor') {
      const docExists = doctors.some(d => d.id === newAccount.id || d.name.toLowerCase() === newAccount.name.toLowerCase());
      if (!docExists) {
        const newDoc: Doctor = {
          id: newAccount.id,
          name: newAccount.name.startsWith('Dr.') ? newAccount.name : `Dr. ${newAccount.name}`,
          degree: newAccount.doctorDegree || 'MBBS, DO, Consultant Optometry',
          specialty: newAccount.doctorSpecialty || 'Comprehensive Ophthalmology & Refraction',
          experienceYears: 5,
          room: newAccount.doctorRoom || 'Room 103 (Clinical OPD)',
          shift: newAccount.doctorShift || 'Morning',
          image: 'https://images.unsplash.com/photo-1594824813575-f860538a7c28?auto=format&fit=crop&w=600&q=80',
          rating: 4.8,
          availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          bio: 'Clinical optometrist & vision care specialist.'
        };
        setDoctors(prev => [...prev, newDoc]);
        void writeFirestoreDoc('doctors', newDoc.id, newDoc as unknown as Record<string, unknown>);
      }
    }

    setCurrentUser(newAccount);
    setCurrentRole(newAccount.role);
    setIsAuthenticated(true);
    safeSetStorage('eyeclinic_active_user_v8', newAccount);
    safeSetStorage('eyeclinic_auth_session_v9', true);

    if (newAccount.role === 'patient') {
      setActiveView('patient-portal');
    } else if (newAccount.role === 'doctor') {
      setActiveView('doctor-portal');
    } else if (newAccount.role === 'admin') {
      setActiveView('admin-panel');
    }

    // Persist full profile to Firestore users collection in real time
    void writeFirestoreDoc('users', newAccount.id, {
      ...newAccount,
      dateJoined: newAccount.dateCreated
    });

    showToast('success', 'Account Registered', `Account created! Login ID: "${newAccount.loginId}".`);
    return { success: true, message: `Account created successfully! Your Login ID is ${newAccount.loginId}`, account: newAccount };
  };

  // Admin action: Create new user with Login ID & Password
  const adminCreateAccount = (
    accountData: Omit<UserAccount, 'id' | 'dateCreated'>
  ): { success: boolean; message: string; account?: UserAccount } => {
    const cleanId = accountData.loginId.trim().toLowerCase();
    const exists = accounts.some(a => a.loginId.toLowerCase() === cleanId);
    if (exists) {
      return { success: false, message: `Login ID "${accountData.loginId}" already exists.` };
    }

    const nowIso = new Date().toISOString();
    const newAccount: UserAccount = {
      ...accountData,
      id: `${accountData.role}-${Date.now().toString().slice(-6)}`,
      loginId: accountData.loginId.trim(),
      dateCreated: nowIso
    };

    setAccounts(prev => [newAccount, ...prev]);
    void writeFirestoreDoc('users', newAccount.id, {
      ...newAccount,
      dateJoined: newAccount.dateCreated
    });

    if (newAccount.role === 'doctor') {
      const newDoc: Doctor = {
        id: newAccount.id,
        name: newAccount.name.startsWith('Dr.') ? newAccount.name : `Dr. ${newAccount.name}`,
        degree: newAccount.doctorDegree || 'MBBS, DO, Consultant Optometry',
        specialty: newAccount.doctorSpecialty || 'Clinical Specialist',
        experienceYears: 6,
        room: newAccount.doctorRoom || 'Room 106',
        shift: newAccount.doctorShift || 'Morning',
        image: 'https://images.unsplash.com/photo-1594824813575-f860538a7c28?auto=format&fit=crop&w=600&q=80',
        rating: 4.8,
        availableDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        bio: 'Hospital appointed clinical staff.'
      };
      setDoctors(prev => [...prev, newDoc]);
      void writeFirestoreDoc('doctors', newDoc.id, newDoc as unknown as Record<string, unknown>);
    }

    showToast('success', 'Account Created', `Created ${newAccount.role} Login ID: "${newAccount.loginId}" with password.`);
    return { success: true, message: `Created credentials for ${newAccount.name}`, account: newAccount };
  };

  const adminDeleteAccount = (accountId: string) => {
    if (accounts.length <= 1) {
      showToast('error', 'Cannot Delete', 'At least one account must remain in the system.');
      return;
    }
    setAccounts(prev => prev.filter(a => a.id !== accountId));
    deleteDoc(doc(db, 'users', accountId)).catch(err => {
      handleFirestoreError(err, OperationType.DELETE, `users/${accountId}`);
    });
    showToast('info', 'Account Removed', 'User login credentials deleted.');
  };

  const resetPassword = (accountId: string, newPass: string) => {
    const existing = accounts.find(a => a.id === accountId);
    setAccounts(prev => prev.map(a => a.id === accountId ? { ...a, password: newPass } : a));
    if (currentUser.id === accountId) {
      setCurrentUser(prev => ({ ...prev, password: newPass }));
    }
    if (existing) {
      void writeFirestoreDoc('users', accountId, {
        ...existing,
        password: newPass
      });
    }
    showToast('success', 'Password Updated', 'Password successfully changed and saved.');
  };

  const updateProfile = (accountId: string, updates: Partial<UserAccount>) => {
    const existing = accounts.find(a => a.id === accountId);
    setAccounts(prev => prev.map(a => a.id === accountId ? { ...a, ...updates } : a));
    if (currentUser.id === accountId) {
      setCurrentUser(prev => ({ ...prev, ...updates }));
    }
    const baseName = updates.name ?? existing?.name ?? currentUser.name ?? '';
    const baseEmail = updates.email ?? existing?.email ?? currentUser.email ?? '';
    void writeFirestoreDoc('users', accountId, {
      ...(existing || {}),
      ...updates,
      id: accountId,
      name: baseName,
      email: baseEmail
    });
    showToast('success', 'Profile Updated', 'Account details have been refreshed.');
  };

  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Monitor Firebase Auth state change
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (fbUser) => {
      const hasSession = safeGetStorage('eyeclinic_auth_session_v9', false);
      if (fbUser && hasSession) {
        try {
          const userDocRef = doc(db, 'users', fbUser.uid);
          const snap = await getDoc(userDocRef);
          if (snap.exists()) {
            const data = normalizeFirestoreData(snap.data() as User);
            setCurrentUser(data);
            setCurrentRole(data.role || 'patient');
          } else {
            const nowIso = new Date().toISOString();
            const newUser: User = {
              id: fbUser.uid,
              name: fbUser.displayName || 'Patient',
              email: fbUser.email || '',
              phone: fbUser.phoneNumber || '',
              role: 'patient',
              dateJoined: nowIso
            };
            await writeFirestoreDoc('users', fbUser.uid, { ...newUser, dateCreated: nowIso });
            setCurrentUser(newUser);
            setCurrentRole('patient');
          }
          setIsAuthenticated(true);
        } catch (err) {
          console.warn('Error fetching Firestore user profile:', err);
        }
      }
      setIsAuthLoading(false);
    });

    return () => unsubAuth();
  }, []);

  const signInWithGoogle = async (): Promise<{ success: boolean; message: string }> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const uid = res.user.uid;
      const userRef = doc(db, 'users', uid);
      const snap = await getDoc(userRef);
      let profile: User;
      if (snap.exists()) {
        profile = normalizeFirestoreData(snap.data() as User);
      } else {
        const nowIso = new Date().toISOString();
        profile = {
          id: uid,
          name: res.user.displayName || 'Patient',
          email: res.user.email || '',
          phone: res.user.phoneNumber || '',
          role: 'patient',
          dateJoined: nowIso
        };
        await writeFirestoreDoc('users', uid, { ...profile, dateCreated: nowIso });
      }
      const role = profile.role || 'patient';
      setCurrentUser(profile);
      setCurrentRole(role);
      setIsAuthenticated(true);
      safeSetStorage('eyeclinic_active_user_v8', profile);
      safeSetStorage('eyeclinic_auth_session_v9', true);
      setActiveView(role === 'doctor' ? 'doctor-portal' : role === 'admin' ? 'admin-panel' : 'patient-portal');
      showToast('success', 'Signed In with Google', `Welcome, ${profile.name}!`);
      return { success: true, message: 'Google sign in successful' };
    } catch (err: any) {
      console.error('Google Sign In error:', err);
      showToast('error', 'Google Sign In Failed', err.message || 'Could not authenticate with Google.');
      return { success: false, message: err.message || 'Google sign in failed' };
    }
  };

  const signUpWithEmail = async (data: {
    name: string;
    email: string;
    password?: string;
    phone: string;
    age?: number;
    gender?: 'Male' | 'Female' | 'Other';
  }): Promise<{ success: boolean; message: string }> => {
    try {
      let uid = `usr-${Date.now()}`;
      if (data.password && data.password.length >= 6) {
        try {
          const cred = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
          uid = cred.user.uid;
        } catch (authErr: any) {
          console.warn('Firebase Email Auth Notice:', authErr.message);
        }
      }

      const nowIso = new Date().toISOString();
      const userProfile: User = {
        id: uid,
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        role: 'patient',
        patientAge: data.age,
        patientGender: data.gender,
        dateJoined: nowIso
      };

      // Store in Firestore users collection
      await writeFirestoreDoc('users', uid, { ...userProfile, dateCreated: nowIso });
      setCurrentUser(userProfile);
      setCurrentRole('patient');
      setIsAuthenticated(true);
      safeSetStorage('eyeclinic_active_user_v8', userProfile);
      safeSetStorage('eyeclinic_auth_session_v9', true);
      setActiveView('patient-portal');
      showToast('success', 'Account Registered!', `Welcome to EyeClinic, ${data.name}!`);
      return { success: true, message: 'Account registered successfully' };
    } catch (err: any) {
      console.error('Sign up error:', err);
      showToast('error', 'Registration Failed', err.message || 'Could not register user account.');
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const signInWithEmail = async (email: string, password?: string): Promise<{ success: boolean; message: string }> => {
    try {
      const cleanEmail = email.trim().toLowerCase();
      let foundUser: User | null = null;

      if (password && password.length >= 6) {
        try {
          const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
          const snap = await getDoc(doc(db, 'users', cred.user.uid));
          if (snap.exists()) {
            foundUser = normalizeFirestoreData(snap.data() as User);
          }
        } catch (authErr: any) {
          console.warn('Firebase Sign In check:', authErr.message);
        }
      }

      if (!foundUser) {
        try {
          const q = query(collection(db, 'users'), where('email', '==', cleanEmail), limit(1));
          const qSnap = await getDocs(q);
          if (!qSnap.empty) {
            foundUser = normalizeFirestoreData(qSnap.docs[0].data() as User);
          }
        } catch (queryErr) {
          console.warn('Firestore user search notice:', queryErr);
        }
      }

      if (foundUser) {
        const role = foundUser.role || 'patient';
        setCurrentUser(foundUser);
        setCurrentRole(role);
        setIsAuthenticated(true);
        safeSetStorage('eyeclinic_active_user_v8', foundUser);
        safeSetStorage('eyeclinic_auth_session_v9', true);
        setActiveView(role === 'doctor' ? 'doctor-portal' : role === 'admin' ? 'admin-panel' : 'patient-portal');
        showToast('success', 'Welcome Back!', `Signed in as ${foundUser.name}.`);
        return { success: true, message: 'Signed in successfully' };
      } else {
        // Create user record in Firestore
        const newUid = `usr-${Date.now()}`;
        const nowIso = new Date().toISOString();
        const newUserProfile: User = {
          id: newUid,
          name: cleanEmail.split('@')[0],
          email: cleanEmail,
          phone: '',
          role: 'patient',
          dateJoined: nowIso
        };
        await writeFirestoreDoc('users', newUid, { ...newUserProfile, dateCreated: nowIso });
        setCurrentUser(newUserProfile);
        setCurrentRole('patient');
        setIsAuthenticated(true);
        safeSetStorage('eyeclinic_active_user_v8', newUserProfile);
        safeSetStorage('eyeclinic_auth_session_v9', true);
        setActiveView('patient-portal');
        showToast('success', 'Signed In', `Signed in as ${newUserProfile.name}.`);
        return { success: true, message: 'Signed in successfully' };
      }
    } catch (err: any) {
      console.error('Sign in error:', err);
      showToast('error', 'Sign In Failed', err.message || 'Could not sign in.');
      return { success: false, message: err.message || 'Sign in failed' };
    }
  };

  const signOutUser = async (): Promise<void> => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Firebase signOut notice:', err);
    }
    setIsAuthenticated(false);
    setActiveModal(null);
    safeSetStorage('eyeclinic_auth_session_v9', false);
    safeSetStorage('eyeclinic_active_user_v8', null);
    showToast('info', 'Signed Out', 'You have been logged out of EyeClinic.');
  };

  const logout = () => {
    signOutUser();
  };

  // Role switching
  const switchRole = (role: Role) => {
    setCurrentRole(role);
    setIsAuthenticated(true);
    const match = accounts.find(a => a.role === role);
    if (match) {
      setCurrentUser(match);
    }
    if (role === 'patient') {
      setActiveView('patient-portal');
      showToast('info', 'Patient Dashboard', `Switched to Patient: ${match?.name || 'Patient'}`);
    } else if (role === 'doctor') {
      setActiveView('doctor-portal');
      showToast('info', 'Doctor Dashboard', `Switched to Doctor: ${match?.name || 'Doctor'}`);
    } else if (role === 'admin') {
      setActiveView('admin-panel');
      showToast('info', 'Admin Dashboard', `Switched to Admin: ${match?.name || 'Admin'}`);
    }
  };

  // Appointments
  const bookAppointment = (data: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => {
    // Check conflicts: check if the user already has an appointment at this exact date & time
    const userConflict = appointments.some(
      a => a.patientEmail === data.patientEmail && a.date === data.date && a.timeSlot === data.timeSlot && a.status !== 'cancelled'
    );
    if (userConflict) {
      showToast('warning', 'Slot Conflict', 'You already have an appointment booked for this time slot.');
      return { success: false, message: 'You already have an appointment booked for this time slot.' };
    }

    // Check slot capacity limit
    const existingForSlot = appointments.filter(
      a => a.date === data.date && a.timeSlot === data.timeSlot && a.status !== 'cancelled'
    );
    const matchedSlot = slots.find(s => s.time === data.timeSlot && s.shift === data.shift);
    const capacity = matchedSlot ? matchedSlot.maxCapacity : 4;

    if (existingForSlot.length >= capacity) {
      showToast('error', 'Slot Full', 'This time slot has reached maximum capacity. Please choose another slot.');
      return { success: false, message: 'This time slot is fully booked.' };
    }

    const newAppointment: Appointment = {
      ...data,
      id: `apt-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    setAppointments(prev => [newAppointment, ...prev]);

    // Persist appointment in real time to Firestore
    void writeFirestoreDoc('appointments', newAppointment.id, newAppointment as unknown as Record<string, unknown>);

    // Update slots booked count dynamically and persist to Firestore
    if (matchedSlot) {
      const updatedSlot: TimeSlot = {
        ...matchedSlot,
        bookedCount: Math.min(matchedSlot.maxCapacity, matchedSlot.bookedCount + 1)
      };
      setSlots(prev => prev.map(s => (s.id === matchedSlot.id ? updatedSlot : s)));
      void writeFirestoreDoc('slots', matchedSlot.id, updatedSlot as unknown as Record<string, unknown>);
    }

    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch {
      // ignore
    }

    showToast(
      'success',
      'Appointment Requested!',
      `Your appointment for ${data.serviceType} on ${data.date} at ${data.timeSlot} (${data.shift}) is submitted.`
    );

    return { success: true, message: 'Appointment booked successfully' };
  };

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    const existing = appointments.find(apt => apt.id === id);
    setAppointments(prev =>
      prev.map(apt => (apt.id === id ? { ...apt, status } : apt))
    );
    void writeFirestoreDoc(
      'appointments',
      id,
      existing ? { ...existing, status } : { status }
    );
    showToast('info', 'Status Updated', `Appointment ${id} marked as ${status}`);
  };

  const assignDoctorToAppointment = (appointmentId: string, doctorId: string) => {
    const selectedDoctor = doctors.find(d => d.id === doctorId);
    if (!selectedDoctor) return;
    const existing = appointments.find(apt => apt.id === appointmentId);
    const updates = {
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      doctorSpecialty: selectedDoctor.specialty
    };
    setAppointments(prev =>
      prev.map(apt =>
        apt.id === appointmentId ? { ...apt, ...updates } : apt
      )
    );
    void writeFirestoreDoc(
      'appointments',
      appointmentId,
      existing ? { ...existing, ...updates } : updates
    );
    showToast('success', 'Doctor Reassigned', `Assigned ${selectedDoctor.name} to appointment.`);
  };

  // Doctors
  const addDoctor = (doctor: Doctor) => {
    setDoctors(prev => [...prev, doctor]);
    void writeFirestoreDoc('doctors', doctor.id, doctor as unknown as Record<string, unknown>);
    showToast('success', 'Doctor Added', `${doctor.name} added to EyeClinic team.`);
  };

  const updateDoctor = (doctor: Doctor) => {
    setDoctors(prev => prev.map(d => (d.id === doctor.id ? doctor : d)));
    void writeFirestoreDoc('doctors', doctor.id, doctor as unknown as Record<string, unknown>);
    showToast('info', 'Doctor Profile Updated', `${doctor.name} profile saved.`);
  };

  // Prescriptions
  const createPrescription = (data: Omit<Prescription, 'id'>) => {
    const newRxId = `rx-${Math.floor(1000 + Math.random() * 9000)}`;
    const newRx: Prescription = {
      ...data,
      id: newRxId
    };

    setPrescriptions(prev => [newRx, ...prev]);

    // Persist to Firestore with real-time createdAt timestamp
    void writeFirestoreDoc('prescriptions', newRx.id, {
      ...newRx,
      createdAt: new Date().toISOString()
    });

    // Also mark associated appointment as completed and link Rx
    if (data.appointmentId) {
      const existingApt = appointments.find(apt => apt.id === data.appointmentId);
      setAppointments(prev =>
        prev.map(apt =>
          apt.id === data.appointmentId
            ? { ...apt, status: 'completed', prescriptionId: newRxId }
            : apt
        )
      );
      void writeFirestoreDoc(
        'appointments',
        data.appointmentId,
        existingApt
          ? { ...existingApt, status: 'completed', prescriptionId: newRxId }
          : { status: 'completed', prescriptionId: newRxId }
      );
    }

    try {
      confetti({
        particleCount: 40,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      // ignore
    }

    showToast('success', 'Prescription Issued', `Digital Rx ${newRxId} issued for ${data.patientName}.`);
  };

  // Products
  const addProduct = (product: Product) => {
    setProducts(prev => [product, ...prev]);
    void writeFirestoreDoc('products', product.id, product as unknown as Record<string, unknown>);
    showToast('success', 'Frame Added', `${product.name} added to catalogue.`);
  };

  const updateProductStock = (id: string, newStock: number) => {
    const safeStock = Math.max(0, newStock);
    const existing = products.find(p => p.id === id);
    setProducts(prev =>
      prev.map(p =>
        p.id === id ? { ...p, stockCount: safeStock, inStock: safeStock > 0 } : p
      )
    );
    void writeFirestoreDoc(
      'products',
      id,
      existing
        ? { ...existing, stockCount: safeStock, inStock: safeStock > 0 }
        : { stockCount: safeStock, inStock: safeStock > 0 }
    );
    showToast('info', 'Stock Updated', `Inventory updated for item.`);
  };

  const updateProductPrice = (id: string, newPrice: number) => {
    const safePrice = Math.max(0, newPrice);
    const existing = products.find(p => p.id === id);
    setProducts(prev =>
      prev.map(p => (p.id === id ? { ...p, price: safePrice } : p))
    );
    void writeFirestoreDoc(
      'products',
      id,
      existing ? { ...existing, price: safePrice } : { price: safePrice }
    );
    showToast('info', 'Price Updated', `Price updated.`);
  };

  // Cart
  const addToCart = (item: Omit<CartItem, 'id'>) => {
    const existingIndex = cart.findIndex(
      ci => ci.product.id === item.product.id && ci.lensType === item.lensType && ci.prescriptionId === item.prescriptionId
    );
    if (existingIndex > -1) {
      setCart(prev =>
        prev.map((ci, idx) =>
          idx === existingIndex ? { ...ci, quantity: ci.quantity + item.quantity } : ci
        )
      );
    } else {
      const newItem: CartItem = {
        ...item,
        id: `cart-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`
      };
      setCart(prev => [...prev, newItem]);
    }
    showToast('success', 'Added to Cart', `${item.product.name} added to your cart.`);
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(ci => ci.id !== itemId));
    showToast('info', 'Item Removed', 'Removed frame from cart.');
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prev =>
      prev.map(ci => (ci.id === itemId ? { ...ci, quantity } : ci))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartTotal = React.useMemo(() => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const lensTotal = cart.reduce((acc, item) => acc + (item.lensPrice || 0) * item.quantity, 0);
    const itemCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    return {
      subtotal,
      lensTotal,
      total: subtotal + lensTotal,
      itemCount
    };
  }, [cart]);

  // Wishlist
  const toggleWishlist = (productId: string) => {
    if (wishlist.includes(productId)) {
      setWishlist(prev => prev.filter(id => id !== productId));
      showToast('info', 'Removed from Wishlist', 'Item removed from your favorites.');
    } else {
      setWishlist(prev => [...prev, productId]);
      showToast('success', 'Added to Wishlist', 'Saved to your favorites.');
    }
  };

  // Orders
  const placeOrder = (orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'orderStatus'>): Order => {
    const newOrderNumber = `EYE-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;
    const newOrder: Order = {
      ...orderData,
      id: `ord-${Date.now().toString().slice(-6)}`,
      orderNumber: newOrderNumber,
      orderStatus: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    setOrders(prev => [newOrder, ...prev]);
    clearCart();

    // Persist order in real time to Firestore
    void writeFirestoreDoc('orders', newOrder.id, newOrder as unknown as Record<string, unknown>);

    // Decrement purchased inventory in state & Firestore
    const qtyByProduct = new Map<string, number>();
    orderData.items.forEach(item => {
      qtyByProduct.set(
        item.product.id,
        (qtyByProduct.get(item.product.id) || 0) + item.quantity
      );
    });
    if (qtyByProduct.size > 0) {
      setProducts(prev =>
        prev.map(p => {
          const orderedQty = qtyByProduct.get(p.id);
          if (!orderedQty) return p;
          const nextStock = Math.max(0, p.stockCount - orderedQty);
          const updatedProduct: Product = {
            ...p,
            stockCount: nextStock,
            inStock: nextStock > 0
          };
          void writeFirestoreDoc('products', p.id, updatedProduct as unknown as Record<string, unknown>);
          return updatedProduct;
        })
      );
    }

    try {
      confetti({
        particleCount: 80,
        spread: 80,
        origin: { y: 0.5 }
      });
    } catch {
      // ignore
    }

    showToast('success', 'Order Confirmed!', `Order ${newOrderNumber} placed successfully.`);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const existing = orders.find(o => o.id === orderId);
    setOrders(prev =>
      prev.map(o => (o.id === orderId ? { ...o, orderStatus: status } : o))
    );
    void writeFirestoreDoc(
      'orders',
      orderId,
      existing ? { ...existing, orderStatus: status } : { orderStatus: status }
    );
    showToast('info', 'Order Updated', `Order ${orderId} status set to ${status}.`);
  };

  // Reviews
  const addReview = (review: Omit<PatientReview, 'id' | 'date' | 'approved'>) => {
    const newReview: PatientReview = {
      ...review,
      id: `rev-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      approved: true // default approved in prototype
    };
    setReviews(prev => [newReview, ...prev]);

    void writeFirestoreDoc('reviews', newReview.id, newReview as unknown as Record<string, unknown>);

    showToast('success', 'Review Submitted', 'Thank you for your valuable feedback!');
  };

  const moderateReview = (id: string, approved: boolean, featured = false) => {
    const existing = reviews.find(r => r.id === id);
    setReviews(prev =>
      prev.map(r => (r.id === id ? { ...r, approved, featured } : r))
    );
    void writeFirestoreDoc(
      'reviews',
      id,
      existing ? { ...existing, approved, featured } : { approved, featured }
    );
    showToast('info', 'Review Moderated', `Review visibility updated.`);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        currentRole,
        isAuthenticated,
        isAuthLoading,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        signOutUser,
        accounts,
        login,
        registerAccount,
        logout,
        adminCreateAccount,
        adminDeleteAccount,
        resetPassword,
        updateProfile,
        switchRole,
        doctors,
        addDoctor,
        updateDoctor,
        slots,
        appointments,
        bookAppointment,
        updateAppointmentStatus,
        assignDoctorToAppointment,
        prescriptions,
        createPrescription,
        products,
        addProduct,
        updateProductStock,
        updateProductPrice,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartTotal,
        wishlist,
        toggleWishlist,
        orders,
        placeOrder,
        updateOrderStatus,
        reviews,
        addReview,
        moderateReview,
        activeModal,
        setActiveModal,
        selectedProduct,
        setSelectedProduct,
        selectedAppointmentForRx,
        setSelectedAppointmentForRx,
        activeView,
        setActiveView,
        toast,
        showToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
