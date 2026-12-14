import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import StripeCheckout from '../components/StripeCheckout';

const getImageUrl = (image) => {
  if (!image) return null;
  if (image.startsWith('http')) return image;
  const path = image.replace(/^\/?(?:storage\/)?/, '');
  return `${window.location.origin}/storage/${path}`;
};

export default function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [clientSecret, setClientSecret] = useState(null);
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    api
      .get('/api/products')
      .then((res) => setProducts(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load products.'))
      .finally(() => setLoading(false));
  }, []);

  const handleBuyNow = async (product) => {
    setPaymentError('');

    try {
      const { data } = await api.post('/stripe/create-payment-intent', {
        product_id: product.id,
        amount: product.price,
      });

      setClientSecret(data.clientSecret);
    } catch (err) {
      setPaymentError(err.response?.data?.message || 'Unable to start payment.');
    }
  };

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
        {paymentError && (
          <div className="mx-auto mb-4 max-w-[1100px] rounded-md border border-red-300 bg-red-50 p-3 text-center text-sm text-red-700">
            {paymentError}
          </div>
        )}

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
            {products.map((product) => {
              const imageUrl = getImageUrl(product.cover_image);

              return (
                <div key={product.id} className="flex flex-col">
                <Link
                  to={`/shop/${product.id}`}
                  state={{ product }}
                  style={{
                    display: 'block',
                    textDecoration: 'none',
                    color: 'inherit',
                    padding: '1.25rem',
                    backgroundColor: '#FBF6EC',
                    border: '1px solid #E0C8A8',
                    borderRadius: '8px',
                    boxShadow: '0 1px 3px rgba(62, 39, 35, 0.08)',
                    transition: 'box-shadow 0.15s, border-color 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(62, 39, 35, 0.15)';
                    e.currentTarget.style.borderColor = '#D4AF37';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.boxShadow = '0 1px 3px rgba(62, 39, 35, 0.08)';
                    e.currentTarget.style.borderColor = '#E0C8A8';
                  }}
                >
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      style={{
                        width: '100%',
                        height: '180px',
                        objectFit: 'cover',
                        borderRadius: '6px',
                        backgroundColor: '#F4EBD9',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '180px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '6px',
                        backgroundColor: '#F4EBD9',
                        color: '#9C8B7A',
                        fontSize: '0.9rem',
                      }}
                    >
                      No image
                    </div>
                  )}

                  <h2
                    style={{
                      margin: '1rem 0 0.5rem',
                      fontFamily: 'Cinzel, serif',
                      fontSize: '1.15rem',
                      color: '#3E2723',
                    }}
                  >
                    {product.name}
                  </h2>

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
                </Link>

                <button
                  type="button"
                  onClick={() => handleBuyNow(product)}
                  className="btn-primary mt-4 w-full"
                >
                  Buy Now
                </button>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {clientSecret && (
        <StripeCheckout
          clientSecret={clientSecret}
          onSuccess={() => setClientSecret(null)}
          onClose={() => setClientSecret(null)}
        />
      )}
    </div>
  );
}