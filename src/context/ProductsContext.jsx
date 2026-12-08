import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';
import { CATEGORIES, PRODUCTS, getProductById as staticGetById } from '../data/products';
import { resolveLocalProductImage } from '../components/ProductImage';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(PRODUCTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const normalizeProduct = (product) => ({
    ...product,
    image: resolveLocalProductImage(product, product.image),
    colors: product.colors?.length ? product.colors : ['Obsidian', 'Chalk', 'Indigo'],
    sizes: product.sizes?.length ? product.sizes : ['XS', 'S', 'M', 'L', 'XL'],
  });

  const deduplicateProducts = (list) => {
    const seen = new Set();
    return list.filter((item) => {
      const key = String(item?.name || item?._id || item?.id).toLowerCase().trim();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const fetchCatalog = async () => {
    setLoading(true);
    const { data, error: apiError } = await api.products.getAll();
    setLoading(false);

    if (apiError) {
      setError(apiError);
      return;
    }

    if (data?.products && Array.isArray(data.products)) {
      const normalizedApi = deduplicateProducts(data.products.map(normalizeProduct));
      setProducts(normalizedApi);
    }
  };

  useEffect(() => {
    let isMounted = true;
    (async () => {
      if (!isMounted) return;
      await fetchCatalog();
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  function getProductById(id) {
    if (!id) return undefined;
    return (
      products.find((p) => String(p.id) === String(id) || String(p._id) === String(id)) ||
      staticGetById(id)
    );
  }

  async function addProduct(newProductData) {
    const formattedData = normalizeProduct({
      name: newProductData.name,
      category: newProductData.category || 'Outerwear',
      price: Number(newProductData.price) || 0,
      inventory: Number(newProductData.inventory) || 25,
      badge: newProductData.badge || 'New In',
      accent: newProductData.accent || 'Studio Release',
      vtoType: newProductData.vtoType || 'upper-body',
      sizes: newProductData.sizes || ['XS', 'S', 'M', 'L', 'XL'],
      image: newProductData.image,
      description: newProductData.description || 'Tailored silhouette calibrated for virtual fitting.',
    });

    const { data, error: apiError } = await api.products.create(formattedData);
    if (apiError || !data) {
      return { success: false, error: apiError || 'Failed to save product to catalog.' };
    }

    const created = normalizeProduct(data);
    setProducts((prev) => deduplicateProducts([created, ...prev]));
    return { success: true, product: created };
  }

  async function updateProduct(id, updatedFields) {
    const { data, error: apiError } = await api.products.update(id, updatedFields);
    if (apiError || !data) {
      return { success: false, error: apiError || 'Failed to update product.' };
    }

    const updated = normalizeProduct(data);
    setProducts((prev) =>
      prev.map((p) => (String(p.id) === String(id) || String(p._id) === String(id) ? updated : p))
    );
    return { success: true, product: updated };
  }

  async function deleteProduct(id) {
    const { error: apiError } = await api.products.delete(id);
    if (apiError) {
      return { success: false, error: apiError };
    }

    setProducts((prev) =>
      prev.filter((p) => String(p.id) !== String(id) && String(p._id) !== String(id))
    );
    return { success: true };
  }

  const categories = useMemo(() => {
    const dynamicCats = products.map((p) => p.category).filter(Boolean);
    const orderedDefaults = CATEGORIES.filter((c) => c !== 'All' && dynamicCats.includes(c));
    return ['All', ...new Set([...orderedDefaults, ...dynamicCats])];
  }, [products]);

  const value = useMemo(
    () => ({
      products,
      categories,
      loading,
      error,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      refreshProducts: fetchCatalog,
    }),
    [products, categories, loading, error]
  );

  return <ProductsContext.Provider value={value}>{children}</ProductsContext.Provider>;
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error('useProducts must be used within ProductsProvider');
  }
  return context;
}
