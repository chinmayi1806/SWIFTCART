import { createSlice } from "@reduxjs/toolkit";

const STORAGE_KEY = "swiftcart-cart";

function getStoredCart() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function persistCart(items) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

const cartSlice = createSlice({
  name: "cart",
  initialState: {
    isOpen: false,
    items: getStoredCart(),
  },
  reducers: {
    addToCart(state, action) {
      const { product, quantity = 1 } = action.payload;
      const existingItem = state.items.find((item) => item.id === product.id);

      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        state.items.push({
          id: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          image: product.image,
          price: product.price,
          quantity,
        });
      }

      state.isOpen = true;
      persistCart(state.items);
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload);
      persistCart(state.items);
    },
    updateCartQuantity(state, action) {
      const { productId, quantity } = action.payload;
      const item = state.items.find((entry) => entry.id === productId);

      if (!item) {
        return;
      }

      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.id !== productId);
      } else {
        item.quantity = quantity;
      }

      persistCart(state.items);
    },
    openCart(state) {
      state.isOpen = true;
    },
    closeCart(state) {
      state.isOpen = false;
    },
    clearCart(state) {
      state.items = [];
      persistCart(state.items);
    },
    setCart(state, action) {
      state.items = action.payload;
      persistCart(state.items);
    },
  },
});

export const { addToCart, clearCart, closeCart, openCart, removeFromCart, setCart, updateCartQuantity } =
  cartSlice.actions;

export const selectCart = (state) => state.cart;
export const selectCartCount = (state) =>
  state.cart.items.reduce((total, item) => total + item.quantity, 0);
export const selectCartTotal = (state) =>
  state.cart.items.reduce((total, item) => total + item.quantity * item.price, 0);

export default cartSlice.reducer;
