
import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5001';

export default function SearchBrowseListings({
  onMessageSeller,
  currentUser,
  onGoToVerify
}) {
  const [allListings, setAllListings] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    async function loadListings() {
      try {
        const response = await fetch(`${API_URL}/api/listings?status=available`);
        if (!response.ok) throw new Error('Failed to load listings');

        const data = await response.json();
        setAllListings(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error loading listings:', err);
        setAllListings([]);
      }
    }

    loadListings();
  }, []);

  const listings = allListings.filter((item) => {
    const keyword = search.trim().toLowerCase();
    const matchesSearch =
      !keyword ||
      item.title?.toLowerCase().includes(keyword) ||
      item.description?.toLowerCase().includes(keyword);

    const matchesCategory =
      category === 'All' || item.category === category;

    const price = Number(item.price);
    const matchesMin = min === '' || price >= Number(min);
    const matchesMax = max === '' || price <= Number(max);

    return (
      item.status?.toLowerCase() === 'available' &&
      matchesSearch &&
      matchesCategory &&
      matchesMin &&
      matchesMax
    );
  });

  function clearFilters() {
    setSearch('');
    setCategory('All');
    setMin('');
    setMax('');
    setSelectedItem(null);
  }

  function getId(item) {
    return item._id || item.id;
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

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '12px' }}>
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
              placeholder="Min price"
              value={min}
              onChange={(e) => setMin(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="maximum-price">Maximum price ($)</label>
            <input
              id="maximum-price"
              type="number"
              min="0"
              placeholder="Max price"
              value={max}
              onChange={(e) => setMax(e.target.value)}
            />
          </div>
        </div>

        <button type="button" onClick={clearFilters} style={{ marginTop: '12px' }}>
          Clear Filters
        </button>
      </div>

      <p><strong>Available Listings: {listings.length}</strong></p>

      {listings.length === 0 ? (
        <p style={{ color: '#666' }}>No matching available listings found.</p>
      ) : (
        listings.map((item) => {
          const itemId = getId(item);

          return (
            <div key={itemId} className="listing-item">
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px' }}>
                <strong>{item.title}</strong>
                <strong>${Number(item.price).toFixed(2)}</strong>
              </div>

              <div><small>Category: {item.category}</small></div>

              <div style={{ marginTop: '8px' }}>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedItem(
                      selectedItem === itemId ? null : itemId
                    )
                  }
                >
                  {selectedItem === itemId ? 'Hide Details' : 'Inspect Details'}
                </button>
              </div>

              {selectedItem === itemId && (
                <div style={{ marginTop: '10px', padding: '10px', background: '#f9f9f9' }}>
                  <p><strong>Description:</strong> {item.description}</p>
                  <p><strong>Pickup Spot:</strong> {item.location}</p>
                  <p><strong>Seller:</strong> {item.sellerEmail}</p>

                  {!currentUser || !currentUser.isVerified ? (
                    <button type="button" onClick={onGoToVerify}>
                      Verify Account to Message Seller
                    </button>
                  ) : (
                    <button type="button" onClick={() => onMessageSeller(item)}>
                      Message Seller (UC-04)
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
}
