import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';

export default function Products() {
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState('');

  useEffect(() => {
    setProducts([
      { id: 1, name: 'Laptop', price: 999, description: 'High-performance laptop' },
      { id: 2, name: 'Smartphone', price: 699, description: 'Latest smartphone' },
      { id: 3, name: 'Headphones', price: 199, description: 'Noise-cancelling headphones' }
    ]);

    const { q } = router.query;
    if (q) {
      setSearchTerm(q);
      
      let filteredSearch = q;
      filteredSearch = filteredSearch.replace(/<script/gi, '&lt;script')
                                   .replace(/<\/script/gi, '&lt;/script');
      filteredSearch = filteredSearch.replace(/on\w+=/gi, 'x-');
      filteredSearch = filteredSearch.replace(/javascript:/gi, 'java_script:');
      
      setSearchResults(`Search results for: ${filteredSearch}`);
      document.cookie = `last_search=${encodeURIComponent(q)}; path=/; max-age=3600`;
    }
  }, [router.query]);

  const handleSearch = (e) => {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(searchTerm)}`);
  };

  return (
    <div className="products-container">
      <h1>Products</h1>
      
      <form onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>
      
      {searchResults && (
        <div className="search-results" dangerouslySetInnerHTML={{ __html: searchResults }} />
      )}
      
      <div className="products-list">
        {products.map(product => (
          <div key={product.id} className="product-card">
            <h3>{product.name}</h3>
            <p>{product.description}</p>
            <p>Price: ${product.price}</p>
            <button onClick={() => router.push(`/products/${product.id}`)}>View Details</button>
          </div>
        ))}
      </div>
    </div>
  );
}