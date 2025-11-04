import React from "react";

export default function SearchBar({ categories, query, setQuery, categoryId, setCategoryId }) {
  return (
    <div className="row mb-3 g-2 align-items-center">
      <div className="col-sm-6">
        <input
          type="text"
          className="form-control"
          placeholder="Tìm theo tên sản phẩm..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      
      <div className="col-sm-4">
        <select
          className="form-select"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">-- Tất cả thể loại --</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
