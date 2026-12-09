import React, { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import api from '../api';

const getImageUrl = (image) => {
  if (!image) return null;
  if (image.startsWith('http')) return image;
  const path = image.replace(/^\/?(?:storage\/)?/, '');
  return `${window.location.origin}/storage/${path}`;
};

export default function ProductDetail() {
  const { id } = useParams();
  const location = useLocation();
  const passedProduct = location.state?.product;

  const [product, setProduct] = useState(passedProduct || null);
  const [loading, setLoading] = useState(!passedProduct);
  const [error, setError] = useState('');

  useEffect(() => {
    if (passedProduct) return undefined;

    let cancelled = false;

    api
      .get(`/api/products/${id}`)
      .then((res) => {
        if (!cancelled) setProduct(res.data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || 'Product not found.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, passedProduct]);

  if (loading) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '50px 20px',
          color: '#6B5A4A',
        }}
      >
        Loading product...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div
        style={{
          maxWidth: '640px',
          margin: '2rem auto',
          padding: '20px',
          textAlign: 'center',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '8px',
          color: '#b91c1c',
        }}
      >
        {error || 'Product not found.'}
        <div style={{ marginTop: '1rem' }}>
          <Link to="/shop" style={{ color: '#7B241C' }}>
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  const imageUrl = getImageUrl(product.cover_image);

  return (
    <div>
      <header
        style={{
          backgroundColor: '#F4EBD9',
          padding: '1.5rem 1rem',
          borderBottom: '1px solid #E0C8A8',
        }}
      >
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <Link to="/shop" style={{ color: '#7B241C', textDecoration: 'none' }}>
            ← Back to Shop
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1rem 3rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
            gap: '2rem',
            alignItems: 'start',
          }}
        >
          <div>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.name}
                style={{
                  width: '100%',
                  borderRadius: '8px',
                  border: '1px solid #E0C8A8',
                  backgroundColor: '#F4EBD9',
                }}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  aspectRatio: '1 / 1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '8px',
                  backgroundColor: '#F4EBD9',
                  color: '#9C8B7A',
                  border: '1px solid #E0C8A8',
                }}
              >
                No image
              </div>
            )}
          </div>

          <div>
            <h1
              style={{
                margin: '0 0 1rem',
                fontFamily: 'Cinzel, serif',
                fontSize: '1.8rem',
                color: '#3E2723',
              }}
            >
              {product.name}
            </h1>

            <p
              style={{
                margin: '0 0 1.5rem',
                color: '#6B5A4A',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
              }}
            >
              {product.description || 'No description available.'}
            </p>

            <p
              style={{
                margin: '0 0 1.5rem',
                fontSize: '1.4rem',
                fontWeight: 700,
                color: '#7B241C',
              }}
            >
              {Number(product.price).toLocaleString()}
            </p>

            <button
              type="button"
              style={{
                padding: '0.75rem 1.5rem',
                backgroundColor: '#7B241C',
                color: '#F4EBD9',
                border: 'none',
                borderRadius: '6px',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Buy Now
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}