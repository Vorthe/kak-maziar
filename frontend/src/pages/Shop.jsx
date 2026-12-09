import React, { useEffect, useState } from 'react';
import api from '../api';

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/api/products')
      .then((res) => setProducts(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load products.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '50px 20px',
          color: '#6B5A4A',
        }}
      >
        Loading products...
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          padding: '20px',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          color: '#b91c1c',
          maxWidth: '640px',
          margin: '2rem auto',
        }}
      >
        {error}
      </div>
    );
  }

  return (
    <div>
      <header
        style={{
          backgroundColor: '#F4EBD9',
          padding: '2.5rem 1rem',
          textAlign: 'center',
          borderBottom: '1px solid #E0C8A8',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontFamily: 'Cinzel, serif',
            fontSize: '2rem',
            color: '#3E2723',
          }}
        >
          Shop
        </h1>
        <p style={{ margin: '0.5rem 0 0', color: '#6B5A4A' }}>
          Browse our latest products and materials.
        </p>
      </header>

      <main style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        {products.length === 0 ? (
          <div
            style={{
              padding: '3rem 2rem',
              textAlign: 'center',
              backgroundColor: '#F4EBD9',
              border: '1px solid #E0C8A8',
              borderRadius: '8px',
              color: '#6B5A4A',
            }}
          >
            No products available yet.
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {products.map((product) => (
              <div
                key={product.id}
                style={{
                  padding: '1.25rem',
                  backgroundColor: '#FBF6EC',
                  border: '1px solid #E0C8A8',
                  borderRadius: '8px',
                  boxShadow: '0 1px 3px rgba(62, 39, 35, 0.08)',
                  transition: 'box-shadow 0.15s, border-color 0.15s',
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontFamily: 'Cinzel, serif',
                    fontSize: '1.15rem',
                    color: '#3E2723',
                  }}
                >
                  {product.name}
                </h2>
                <p
                  style={{
                    margin: '0.5rem 0',
                    color: '#6B5A4A',
                    fontSize: '0.95rem',
                    minHeight: '2.5em',
                  }}
                >
                  {product.description || 'No description available.'}
                </p>
                <span
                  style={{
                    display: 'inline-block',
                    padding: '0.25rem 0.7rem',
                    backgroundColor: '#7B241C',
                    color: '#F4EBD9',
                    borderRadius: '6px',
                    fontSize: '0.9rem',
                    fontWeight: 600,
                  }}
                >
                  {Number(product.price).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}