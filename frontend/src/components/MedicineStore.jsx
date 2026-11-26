import React, { useState, useEffect } from 'react';
import { 
  Pill, 
  Search, 
  Zap, 
  ExternalLink, 
  ShoppingCart, 
  Plus, 
  Minus, 
  Check, 
  Truck, 
  Clock, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { fetchMedicines } from '../services/api';

export default function MedicineStore({ 
  cart, 
  setCart, 
  isCartOpen, 
  setIsCartOpen, 
  searchPreload = '' 
}) {
  const [medicines, setMedicines] = useState([]);
  const [searchQuery, setSearchQuery] = useState(searchPreload);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  // Checkout modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [deliveryEta, setDeliveryEta] = useState(10);
  const [deliveryAddress, setDeliveryAddress] = useState('Flat 402, Green Avenue, Greater Kailash 1, New Delhi');

  useEffect(() => {
    if (searchPreload) {
      setSearchQuery(searchPreload);
    }
  }, [searchPreload]);

  useEffect(() => {
    loadMedicines();
  }, [searchQuery, selectedCategory]);

  const loadMedicines = async () => {
    setLoading(true);
    try {
      const res = await fetchMedicines(searchQuery, selectedCategory);
      if (res.success) {
        setMedicines(res.medicines);
      }
    } catch (err) {
      console.error('Error fetching medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (med) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === med.id);
      if (existing) {
        return prev.map(item => 
          item.id === med.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...med, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === id) {
          const newQty = item.quantity + delta;
          return newQty > 0 ? { ...item, quantity: newQty } : null;
        }
        return item;
      }).filter(Boolean);
    });
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.discountPrice * item.quantity), 0);

  const categories = [
    'All',
    'Fever & Pain Relief',
    'Antibiotics & Anti-Infectives',
    'Acidity, Gas & Acid Reflux',
    'Hydration & Electrolytes',
    'Immunity & Supplements',
    'Allergy & Anti-Histamines',
    'Diabetes Management',
    'Cardiology & Blood Pressure'
  ];

  const handlePlaceOrder = () => {
    setOrderPlaced(true);
    // Start simulated 10-minute countdown
    const interval = setInterval(() => {
      setDeliveryEta(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 4000);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="max-w-2xl">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md mb-3">
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>⚡ Ultra-Fast 10-Minute Medicine Delivery</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Order Genuine Medicines with Instant Delivery
          </h1>
          <p className="mt-2 text-sm sm:text-base text-emerald-100 leading-relaxed">
            Order directly with guaranteed 10-minute delivery or seamlessly redirect with best discount comparisons across <strong className="text-white">Tata 1mg</strong>, <strong className="text-white">Apollo 24|7</strong>, and <strong className="text-white">Blinkit</strong>.
          </p>
        </div>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search over 10,000+ medicines, generic salts, symptoms (e.g., Dolo, Metformin, Vitamin C)..."
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-slate-200 text-sm bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Categories horizontal scroll */}
        <div className="flex items-center space-x-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs px-3.5 py-2 rounded-xl font-semibold whitespace-nowrap transition-all border ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Medicines Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {medicines.map((med) => (
          <div
            key={med.id}
            className="bg-white rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden group"
          >
            <div className="p-5 space-y-3">
              
              {/* Image & Delivery Badge */}
              <div className="relative h-40 rounded-2xl overflow-hidden bg-slate-100 mb-3">
                <img
                  src={med.image}
                  alt={med.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                
                {/* 10-Min Badge */}
                {med.tenMinDeliveryAvailable && (
                  <div className="absolute top-3 left-3 bg-amber-500 text-slate-950 font-extrabold text-[10px] px-2.5 py-1 rounded-full flex items-center space-x-1 shadow-md">
                    <Zap className="w-3 h-3 fill-slate-950" />
                    <span>⚡ 10 MIN DELIVERY</span>
                  </div>
                )}

                {med.prescriptionRequired && (
                  <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Rx Required
                  </div>
                )}
              </div>

              {/* Title & Generic Details */}
              <div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">
                  {med.category}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {med.name}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {med.genericName}
                </p>
                <p className="text-[11px] text-slate-400">
                  By {med.manufacturer} • {med.dosageForm}
                </p>
              </div>

              {/* Price & Savings */}
              <div className="flex items-baseline space-x-2 pt-1">
                <span className="text-xl font-extrabold text-slate-900">
                  ₹{med.discountPrice.toFixed(2)}
                </span>
                <span className="text-xs text-slate-400 line-through">
                  ₹{med.mrp.toFixed(2)}
                </span>
                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {med.discountPercentage}% OFF
                </span>
              </div>

              <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                {med.description}
              </p>

              {/* Direct Multi-Platform Redirects */}
              <div className="pt-2 border-t border-slate-100">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                  Or Buy Directly on Fast Platforms:
                </span>
                <div className="grid grid-cols-3 gap-1.5 text-center">
                  <a
                    href={med.redirects.tata1mg.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold border border-red-200 flex items-center justify-center space-x-0.5 transition-colors"
                  >
                    <span>Tata 1mg</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>

                  <a
                    href={med.redirects.apollo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-800 text-[10px] font-bold border border-teal-200 flex items-center justify-center space-x-0.5 transition-colors"
                  >
                    <span>Apollo 24|7</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>

                  <a
                    href={med.redirects.blinkit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-[10px] font-bold border border-amber-200 flex items-center justify-center space-x-0.5 transition-colors"
                  >
                    <span>Blinkit</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
              </div>

            </div>

            {/* In-app Add to cart button */}
            <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => addToCart(med)}
                className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center space-x-1.5"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Add to In-App 10m Cart</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col justify-between shadow-2xl p-6 overflow-y-auto animate-fadeIn">
            
            {/* Cart Header */}
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <ShoppingCart className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-800">Your Medicine Cart</h3>
                    <p className="text-xs text-slate-500">⚡ 10-Minute Express Delivery</p>
                  </div>
                </div>

                <button
                  onClick={() => setIsCartOpen(false)}
                  className="text-slate-400 hover:text-slate-600 p-2"
                >
                  ✕
                </button>
              </div>

              {/* Cart Items */}
              <div className="py-4 space-y-3">
                {cart.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">
                    <Pill className="w-12 h-12 mx-auto mb-2 opacity-40" />
                    <p className="text-sm font-semibold">Your medicine cart is empty</p>
                    <p className="text-xs mt-1">Add prescribed medicines to receive within 10 minutes</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                      <div className="flex-1 min-w-0 pr-2">
                        <h4 className="text-xs font-bold text-slate-800 truncate">{item.name}</h4>
                        <span className="text-xs font-bold text-emerald-700">₹{(item.discountPrice * item.quantity).toFixed(2)}</span>
                        <p className="text-[10px] text-slate-400">₹{item.discountPrice} each</p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => updateQuantity(item.id, -1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold text-slate-800">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, 1)}
                          className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Cart Footer & Checkout */}
            {cart.length > 0 && (
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="font-semibold">₹{cartTotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700">
                    <span>10-Minute Express Delivery</span>
                    <span className="font-bold">FREE (College Demo)</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                    <span>Total Amount</span>
                    <span>₹{cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-emerald-600/30 flex items-center justify-center space-x-2"
                >
                  <Truck className="w-4 h-4" />
                  <span>Proceed to 10-Min Delivery</span>
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Checkout & 10-Min Delivery Tracker Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-fadeIn">
            
            {!orderPlaced ? (
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">
                  Instant 10-Min Delivery Dispatch
                </h3>
                
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Delivery Address</label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full p-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-800"
                  />
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-amber-700 flex-shrink-0" />
                  <span>Guaranteed delivery partner assigned from nearest dark-store pharmacy.</span>
                </div>

                <div className="pt-2 flex items-center justify-end space-x-2">
                  <button
                    onClick={() => setIsCheckoutOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20"
                  >
                    Confirm Order (₹{cartTotal.toFixed(2)})
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto animate-bounce">
                  <Truck className="w-8 h-8" />
                </div>
                
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    Order Dispatched!
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Your rider <strong className="text-slate-800">Ravi Shankar (DL-09-EV-3182)</strong> is on the way.
                  </p>
                </div>

                {/* Countdown */}
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-xs text-emerald-700 font-semibold block">Estimated Delivery Arrival</span>
                  <span className="text-3xl font-extrabold text-emerald-900 font-mono">
                    {deliveryEta > 0 ? `${deliveryEta} Mins` : 'ARRIVED AT YOUR DOOR!'}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setIsCheckoutOpen(false);
                    setOrderPlaced(false);
                    setCart([]);
                  }}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs"
                >
                  Done
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
