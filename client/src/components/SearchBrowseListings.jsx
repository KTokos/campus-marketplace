
import { useState } from 'react';

export default function SearchBrowseListings({
  listings = [],
  onMessageSeller,
  currentUser,
  onGoToVerify
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  // Filter available listings by keyword, category, and price.
  const filtered = listings.filter((item) => {
    const status = (item.status || 'Available').toLowerCase();

    // Sold and removed listings are not available for purchase.
    if (status === 'sold' || status === 'removed') {
      return false;
    }

    const keyword = search.trim().toLowerCase();
    const title = (item.title || '').toLowerCase();
    const description = (item.description || '').toLowerCase();

    const matchesSearch =
      title.includes(keyword) || description.includes(keyword);

    const matchesCategory =
      category === 'All' || item.category === category;

    const price = Number(item.price);

    const matchesMin =
      minPrice === '' || price >= Number(minPrice);

    const matchesMax =
      maxPrice === '' || price <= Number(maxPrice);

    return (
      matchesSearch &&
      matchesCategory &&
      matchesMin &&
      matchesMax
    );
  });

  function clearFilters() {
    setSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSelectedItem(null);
  }

  return (
    <div className="card">
      <h2>UC-03: Search and Inspect Listings</h2>

      <p>Search campus listings and find items that match your needs.</p>

      <div style={{ marginBottom: '15px' }}>
        <label htmlFor="listing-search">Search by keyword</label>
        <input
          id="listing-search"
          type="text"
          placeholder="Search titles or descriptions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '15px'
      }}>
        <div>
          <label htmlFor="listing-category">Category</label>
          <select
            id="listing-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="Textbooks">Textbooks</option>
            <option value="Electronics">Electronics</option>
            <option value="Furniture">Furniture</option>
            <option value="Supplies">Supplies</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div>
          <label htmlFor="minimum-price">Minimum price ($)</label>
          <input
            id="minimum-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="No minimum"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="maximum-price">Maximum price ($)</label>
          <input
            id="maximum-price"
            type="number"
            min="0"
            step="0.01"
            placeholder="No maximum"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
      </div>

      <button type="button" onClick={clearFilters}>
        Clear Filters
      </button>

      <p>
        <strong>{filtered.length}</strong> available listing(s) found.
      </p>

      {filtered.length === 0 ? (
        <div className="message-box">
          No listings found. Try changing your search or filters.
        </div>
      ) : (
        filtered.map((item) => (
          <div key={item.id} className="listing-item">
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '10px'
            }}>
              <strong>{item.title}</strong>
              <strong>${Number(item.price).toFixed(2)}</strong>
            </div>

            <div>
              <small>Category: {item.category}</small>
            </div>

            <div style={{ marginTop: '8px' }}>
              <button
                type="button"
                onClick={() =>
                  setSelectedItem(
                    selectedItem?.id === item.id ? null : item
                  )
                }
              >
                {selectedItem?.id === item.id
                  ? 'Hide Details'
                  : 'Inspect Details'}
              </button>
            </div>

            {selectedItem?.id === item.id && (
              <div style={{
                marginTop: '10px',
                padding: '10px',
                background: '#f9f9f9',
                borderTop: '1px solid #eee'
              }}>
                <p>
                  <strong>Description:</strong> {item.description}
                </p>

                <p>
                  <strong>Pickup Spot:</strong> {item.location}
                </p>

                <p>
                  <strong>Seller:</strong> {item.sellerEmail}
                </p>

                {!currentUser || !currentUser.isVerified ? (
                  <button type="button" onClick={onGoToVerify}>
                    Verify Account to Message Seller
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onMessageSeller(item)}
                  >
                    Message Seller (UC-04)
                  </button>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
