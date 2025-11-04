import React, { useEffect, useState } from "react";
import { getProducts, getCategories } from "../api/api";
import { format } from "date-fns";
import SearchBar from "../components/SearchBar";

import "../styles/Product.css";

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    fetchCategories();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const res = await getProducts();
      const sorted = res.data.sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
      );
      setProducts(sorted);
    } finally {
      setLoading(false);
    }
  }

  async function fetchCategories() {
    const res = await getCategories();
    setCategories(res.data);
  }
  
  const filtered = products.filter((p) => {
    const matchName = p.name.toLowerCase().includes(query.trim().toLowerCase());
    const matchCategory = categoryId ? p.categoryId === Number(categoryId) : true;
    return matchName && matchCategory;
  });

  return (
    <div>
      <h2>Danh sách sản phẩm</h2>
      <SearchBar
        categories={categories}
        query={query}
        setQuery={setQuery}
        categoryId={categoryId}
        setCategoryId={setCategoryId}
      />
      {loading ? <p>Đang tải...</p> : (
        filtered.length === 0 ? (
          <p>Không có kết quả</p>
        ) : (
        <table className="table">
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã sản phẩm</th>
              <th>Tên sản phẩm</th>
              <th>Thể loại</th>
              <th>Số lượng</th>
              <th>Giá</th>
              <th>Ngày nhập</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p, idx) => {
              const category = categories.find(c => c.id === p.categoryId);
              return (
                <tr key={p.id}>
                  <td>{idx + 1}</td>
                  <td>{p.code}</td>
                  <td>{p.name}</td>
                  <td>{category ? category.name : "-"}</td>
                  <td>{p.quantity}</td>
                  <td>{p.price.toLocaleString()}</td>
                  <td>{format(new Date(p.importDate), "dd/MM/yyyy")}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        )
      )}
    </div>
  );
}