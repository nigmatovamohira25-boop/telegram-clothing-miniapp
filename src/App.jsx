import React, { useState, useEffect } from 'react';
import './App.css';

const PRODUCTS = [
  {
    id: 1,
    name: 'Худи Oversize Basic',
    price: 350000,
    category: 'Худи',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80',
  },
  {
    id: 2,
    name: 'Футболка Streetwear',
    price: 180000,
    category: 'Футболки',
    sizes: ['S', 'M', 'L'],
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80',
  },
  {
    id: 3,
    name: 'Куртка-ветровка Black',
    price: 520000,
    category: 'Куртки',
    sizes: ['M', 'L', 'XL'],
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80',
  },
  {
    id: 4,
    name: 'Брюки Карго',
    price: 320000,
    category: 'Брюки',
    sizes: ['S', 'M', 'L', 'XL'],
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&q=80',
  },
  {
    id: 5,
    name: 'Свитшот Classic Grey',
    price: 290000,
    category: 'Худи',
    sizes: ['S', 'M', 'L'],
    image: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=500&q=80',
  },
  {
    id: 6,
    name: 'Футболка Heavyweight',
    price: 210000,
    category: 'Футболки',
    sizes: ['M', 'L', 'XL'],
    image: 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=500&q=80',
  },
];

const CATEGORIES = ['Все', 'Худи', 'Футболки', 'Куртки', 'Брюки'];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState({});
  const [orderSent, setOrderSent] = useState(false);

  const tg = window.Telegram?.WebApp;

  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand(); // Разворачивает мини-апп на весь экран
    }
  }, [tg]);

  const handleSizeSelect = (productId, size) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const addToCart = (product) => {
    const size = selectedSizes[product.id] || product.sizes[0];
    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.id === product.id && item.size === size
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].qty += 1;
        return updated;
      }
      return [...prev, { ...product, size, qty: 1 }];
    });
  };

  const updateQty = (id, size, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleCheckout = () => {
    const orderData = {
      items: cart.map(({ name, size, qty, price }) => ({
        name,
        size,
        qty,
        price,
      })),
      total: totalPrice,
    };

    if (tg && tg.sendData) {
      // Отправка данных обратно боту в Telegram
      tg.sendData(JSON.stringify(orderData));
    } else {
      console.log('Заказ оформлен (тест в браузере):', orderData);
    }

    setOrderSent(true);
    setCart([]);
    setTimeout(() => {
      setOrderSent(false);
      setIsCartOpen(false);
    }, 2500);
  };

  const filteredProducts =
    selectedCategory === 'Все'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === selectedCategory);

  const formatPrice = (price) => price.toLocaleString('ru-RU') + ' сум';

  return (
    <div className="app">
      <header className="header">
        <h1>STYLE STORE</h1>
        <button className="cart-btn" onClick={() => setIsCartOpen(true)}>
          🛒 Корзина ({totalItems})
        </button>
      </header>

      <div className="categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`cat-chip ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <main className="grid">
        {filteredProducts.map((product) => {
          const currentSize = selectedSizes[product.id] || product.sizes[0];
          return (
            <div key={product.id} className="card">
              <img src={product.image} alt={product.name} className="card-img" />
              <div className="card-body">
                <h3>{product.name}</h3>
                <p className="price">{formatPrice(product.price)}</p>

                <div className="sizes">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      className={`size-btn ${currentSize === size ? 'active' : ''}`}
                      onClick={() => handleSizeSelect(product.id, size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>

                <button className="add-btn" onClick={() => addToCart(product)}>
                  В корзину
                </button>
              </div>
            </div>
          );
        })}
      </main>

      {isCartOpen && (
        <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Ваша корзина</h2>
              <button className="close-btn" onClick={() => setIsCartOpen(false)}>
                ✕
              </button>
            </div>

            {orderSent ? (
              <div className="order-success">
                <h3>✅ Заказ успешно отправлен!</h3>
                <p>Скоро менеджер свяжется с вами в Telegram.</p>
              </div>
            ) : cart.length === 0 ? (
              <p className="empty-cart">Корзина пока пуста</p>
            ) : (
              <>
                <div className="cart-list">
                  {cart.map((item) => (
                    <div key={`${item.id}-${item.size}`} className="cart-item">
                      <div>
                        <strong>{item.name}</strong>
                        <p className="cart-meta">
                          Размер: {item.size} • {formatPrice(item.price)}
                        </p>
                      </div>
                      <div className="qty-controls">
                        <button onClick={() => updateQty(item.id, item.size, -1)}>
                          -
                        </button>
                        <span>{item.qty}</span>
                        <button onClick={() => updateQty(item.id, item.size, 1)}>
                          +
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-footer">
                  <div className="total-row">
                    <span>Итого:</span>
                    <strong>{formatPrice(totalPrice)}</strong>
                  </div>
                  <button className="checkout-btn" onClick={handleCheckout}>
                    Оформить заказ
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}