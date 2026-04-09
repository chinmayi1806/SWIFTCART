import { createAsyncThunk, createSelector, createSlice } from "@reduxjs/toolkit";
import { heroSlides, movingAds, promoCards } from "../../data/catalog";
import { fetchJson } from "../../lib/api";

const PAGE_SIZE = 10;

function normalize(value) {
  return value.trim().toLowerCase();
}

function mapProduct(product) {
  return {
    id: product.id,
    slug: product.slug,
    name: product.title,
    description: product.description,
    summary: product.summary,
    category: product.category,
    brand: product.brand,
    badge: product.badge,
    image: product.image,
    gallery: product.gallery,
    tint: product.tint,
    price: Number(product.price),
    originalPrice: Number(product.original_price),
    rating: Number(product.rating),
    stock: product.stock,
    seller: product.seller,
    delivery: product.delivery,
    discountPercent: product.discount_percent,
    featureBullets: product.feature_bullets,
    specifications: product.specifications,
    offers: product.offers,
    reviews: product.reviews,
  };
}

export const fetchCatalogData = createAsyncThunk("catalog/fetchCatalogData", async () => {
  const [productResponse, categoryResponse] = await Promise.all([
    fetchJson("/products/"),
    fetchJson("/categories/"),
  ]);

  return {
    categories: categoryResponse.results,
    products: productResponse.map(mapProduct),
  };
});

export const submitReview = createAsyncThunk(
  "catalog/submitReview",
  async ({ productId, review }) => {
    const createdReview = await fetchJson(`/products/${productId}/reviews/`, {
      method: "POST",
      body: JSON.stringify(review),
    });

    return {
      productId,
      review: createdReview,
    };
  },
);

const catalogSlice = createSlice({
  name: "catalog",
  initialState: {
    categories: [],
    currentPage: 1,
    error: null,
    products: [],
    searchQuery: "",
    selectedCategory: "All",
    status: "idle",
  },
  reducers: {
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
      state.currentPage = 1;
    },
    setCategory(state, action) {
      state.selectedCategory = action.payload;
      state.currentPage = 1;
    },
    setPage(state, action) {
      state.currentPage = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCatalogData.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCatalogData.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.products = action.payload.products;
        state.categories = action.payload.categories;
      })
      .addCase(fetchCatalogData.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.error.message || "Unable to load catalog";
      })
      .addCase(submitReview.fulfilled, (state, action) => {
        const product = state.products.find((entry) => entry.id === action.payload.productId);
        if (product) {
          product.reviews = [action.payload.review, ...product.reviews];
        }
      });
  },
});

export const { setCategory, setPage, setSearchQuery } = catalogSlice.actions;

export const selectCatalogState = (state) => state.catalog;
export const selectCategoryOptions = (state) => ["All", ...state.catalog.categories];

export const selectCatalogView = createSelector([selectCatalogState], (catalog) => {
  const search = normalize(catalog.searchQuery);
  const filteredProducts = catalog.products.filter((product) => {
    const matchesCategory =
      catalog.selectedCategory === "All" || product.category === catalog.selectedCategory;
    const haystack = [product.name, product.brand, product.category, product.summary, product.description]
      .join(" ")
      .toLowerCase();
    const matchesSearch = !search || haystack.includes(search);
    return matchesCategory && matchesSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(catalog.currentPage, totalPages);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const pageProducts = filteredProducts.slice(startIndex, startIndex + PAGE_SIZE);

  return {
    categories: ["All", ...catalog.categories],
    currentPage,
    currentRangeStart: filteredProducts.length === 0 ? 0 : startIndex + 1,
    currentRangeEnd: Math.min(startIndex + PAGE_SIZE, filteredProducts.length),
    error: catalog.error,
    movingAds,
    pageSize: PAGE_SIZE,
    products: pageProducts,
    promoCards,
    searchQuery: catalog.searchQuery,
    selectedCategory: catalog.selectedCategory,
    status: catalog.status,
    totalItems: filteredProducts.length,
    totalPages,
    heroSlides,
  };
});

export const selectProductDetails = createSelector(
  [selectCatalogState, (_, productId) => Number(productId)],
  (catalog, productId) => {
    const product = catalog.products.find((entry) => entry.id === productId) || null;
    if (!product) {
      return {
        product: null,
        relatedProducts: [],
      };
    }

    const relatedProducts = catalog.products
      .filter((entry) => entry.category === product.category && entry.id !== product.id)
      .slice(0, 4);

    return {
      product,
      relatedProducts,
    };
  },
);

export default catalogSlice.reducer;
