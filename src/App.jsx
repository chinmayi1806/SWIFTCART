import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Route, Routes, useLocation } from "react-router-dom";
import AccountPanel from "./components/AccountPanel";
import AuthModal from "./components/AuthModal";
import CartDrawer from "./components/CartDrawer";
import CheckoutModal from "./components/CheckoutModal";
import Header from "./components/Header";
import { addToCart, clearCart, openCart, selectCart, setCart } from "./features/cart/cartSlice";
import { fetchCatalogData } from "./features/catalog/catalogSlice";
import { fetchJson } from "./lib/api";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";
import { getStoredLocation, requestReadableLocation } from "./lib/location";

function ScrollToTop() {
  const routeLocation = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [routeLocation.pathname]);

  return null;
}

export default function App() {
  const dispatch = useDispatch();
  const [locationState, setLocationState] = useState(getStoredLocation);
  const [language, setLanguage] = useState("EN");
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutItems, setCheckoutItems] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [ordersStatus, setOrdersStatus] = useState("idle");
  const [pendingAction, setPendingAction] = useState(null);
  const [authState, setAuthState] = useState(() => {
    try {
      const storedValue = window.localStorage.getItem("swiftcart-auth");
      return storedValue
        ? JSON.parse(storedValue)
        : { isAuthenticated: false, displayName: "", email: "", userId: null };
    } catch {
      return { isAuthenticated: false, displayName: "", email: "", userId: null };
    }
  });
  const cart = useSelector(selectCart);

  useEffect(() => {
    dispatch(fetchCatalogData());
  }, [dispatch]);

  useEffect(() => {
    if (!authState.isAuthenticated || !authState.userId) {
      setOrders([]);
      setOrdersStatus("idle");
      setAddresses([]);
      return;
    }

    let isMounted = true;
    setOrdersStatus("loading");

    Promise.all([
      fetchJson(`/orders/?user_id=${authState.userId}`),
      fetchJson(`/addresses/?user_id=${authState.userId}`),
      fetchJson(`/cart/?user_id=${authState.userId}`),
    ])
      .then(([orderData, addressData, cartData]) => {
        if (isMounted) {
          setOrders(orderData);
          setAddresses(addressData);
          dispatch(setCart(cartData.map((item) => ({ ...item, price: Number(item.price) }))));
          setOrdersStatus("succeeded");
        }
      })
      .catch(() => {
        if (isMounted) {
          setOrders([]);
          setAddresses([]);
          setOrdersStatus("failed");
        }
      });

    return () => {
      isMounted = false;
    };
  }, [authState.isAuthenticated, authState.userId, dispatch]);

  useEffect(() => {
    let isMounted = true;

    if (locationState.status !== "idle") {
      return undefined;
    }

    requestReadableLocation().then((nextLocation) => {
      if (isMounted) {
        setLocationState(nextLocation);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [locationState.status]);

  async function handleLocationRequest() {
    setLocationState((current) => ({
      ...current,
      status: "loading",
      addressLine: "Checking your current location and converting it into a readable address.",
    }));

    const nextLocation = await requestReadableLocation();
    setLocationState(nextLocation);
  }

  async function handleAuthSubmit({ mode, name, email, password }) {
    const authPath = mode === "signup" ? "/auth/signup/" : "/auth/login/";
    const payload =
      mode === "signup" ? { name, email, password } : { email, password };
    const user = await fetchJson(authPath, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    const nextAuthState = {
      isAuthenticated: true,
      displayName: user.display_name,
      email: user.email,
      userId: user.id,
    };

    setAuthState(nextAuthState);
    window.localStorage.setItem("swiftcart-auth", JSON.stringify(nextAuthState));
    setIsAuthOpen(false);
    setIsAccountOpen(false);

    if (pendingAction?.type === "add_to_cart") {
      dispatch(addToCart({ product: pendingAction.product }));
      await fetchJson("/cart/", {
        method: "POST",
        body: JSON.stringify({
          user_id: nextAuthState.userId,
          product_id: pendingAction.product.id,
          quantity: 1,
        }),
      });
    }

    if (pendingAction?.type === "buy_now") {
      setCheckoutItems([{ ...pendingAction.product, quantity: 1 }]);
      setIsCheckoutOpen(true);
    }

    if (pendingAction?.type === "checkout") {
      setCheckoutItems(pendingAction.items);
      setIsCheckoutOpen(true);
    }

    setPendingAction(null);
  }

  function requireAuth(action) {
    if (authState.isAuthenticated) {
      if (action.type === "add_to_cart") {
        dispatch(addToCart({ product: action.product }));
      }

      if (action.type === "buy_now") {
        setCheckoutItems([{ ...action.product, quantity: 1 }]);
        setIsCheckoutOpen(true);
      }

      if (action.type === "checkout") {
        setCheckoutItems(action.items);
        setIsCheckoutOpen(true);
      }

      return;
    }

    setPendingAction(action);
    setIsAuthOpen(true);
    setIsAccountOpen(false);
  }

  async function syncCartItem(productId, quantity) {
    if (!authState.isAuthenticated || !authState.userId) {
      return;
    }

    const cartData = await fetchJson("/cart/", {
      method: "POST",
      body: JSON.stringify({
        user_id: authState.userId,
        product_id: productId,
        quantity,
      }),
    });

    dispatch(setCart(cartData.map((item) => ({ ...item, price: Number(item.price) }))));
  }

  async function handleRemoveCartItem(productId) {
    await syncCartItem(productId, 0);
  }

  async function handleUpdateCartQuantity(productId, quantity) {
    await syncCartItem(productId, Math.max(0, quantity));
  }

  async function handleAddToCart(product) {
    requireAuth({ type: "add_to_cart", product });
    if (authState.isAuthenticated) {
      const existing = cart.items.find((item) => item.id === product.id);
      await syncCartItem(product.id, (existing?.quantity || 0) + 1);
    }
  }

  function handleBuyNow(product) {
    requireAuth({ type: "buy_now", product });
  }

  function handleCheckout(items) {
    requireAuth({ type: "checkout", items });
  }

  async function handleSaveAddress(address) {
    const created = await fetchJson("/addresses/", {
      method: "POST",
      body: JSON.stringify({
        user_id: authState.userId,
        ...address,
      }),
    });
    setAddresses((current) => [created, ...current.map((entry) => ({ ...entry, is_default: false }))]);
    return created;
  }

  async function handlePlaceOrder(paymentMethod, addressId) {
    const order = await fetchJson("/orders/create/", {
      method: "POST",
      body: JSON.stringify({
        user_id: authState.userId,
        payment_method: paymentMethod,
        address_id: addressId,
        items: checkoutItems.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
        })),
      }),
    });

    setIsCheckoutOpen(false);
    dispatch(clearCart());
    await Promise.all(
      checkoutItems.map((item) =>
        fetchJson("/cart/", {
          method: "POST",
          body: JSON.stringify({
            user_id: authState.userId,
            product_id: item.id,
            quantity: 0,
          }),
        }).catch(() => null),
      ),
    );
    dispatch(openCart());
    setOrders((current) => [order, ...current]);
    setIsAccountOpen(true);
  }

  function handleSignOut() {
    const nextState = { isAuthenticated: false, displayName: "", email: "", userId: null };
    setAuthState(nextState);
    window.localStorage.setItem("swiftcart-auth", JSON.stringify(nextState));
    setIsAccountOpen(false);
  }

  return (
    <div className="app-shell">
      <ScrollToTop />
      <Header
        authState={authState}
        language={language}
        locationState={locationState}
        onAccountOpen={() => {
          if (authState.isAuthenticated) {
            setIsAccountOpen(true);
          } else {
            setIsAuthOpen(true);
          }
        }}
        onLanguageChange={setLanguage}
        onLocationRequest={handleLocationRequest}
      />
      <AccountPanel
        authState={authState}
        isOpen={isAccountOpen}
        onClose={() => setIsAccountOpen(false)}
        onOpenAuth={() => {
          setIsAccountOpen(false);
          setIsAuthOpen(true);
        }}
        onSignOut={handleSignOut}
        orders={orders}
        ordersStatus={ordersStatus}
      />
      <AuthModal
        authState={authState}
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSubmit={handleAuthSubmit}
      />
      <CheckoutModal
        addresses={addresses}
        isOpen={isCheckoutOpen}
        items={checkoutItems}
        onClose={() => setIsCheckoutOpen(false)}
        onConfirm={handlePlaceOrder}
        onSaveAddress={handleSaveAddress}
      />
      <CartDrawer
        onCheckout={handleCheckout}
        onRemoveItem={handleRemoveCartItem}
        onUpdateQuantity={handleUpdateCartQuantity}
      />
      <Routes>
        <Route path="/" element={<HomePage onAddToCart={handleAddToCart} />} />
        <Route
          path="/products/:productId"
          element={<ProductPage onAddToCart={handleAddToCart} onBuyNow={handleBuyNow} />}
        />
      </Routes>
    </div>
  );
}
