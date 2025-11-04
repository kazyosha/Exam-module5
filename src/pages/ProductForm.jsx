import React, { useEffect, useState } from "react";
import { getCategories, addProduct } from "../api/api";
import { useNavigate } from "react-router-dom";
import { isValid } from "date-fns";

import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/Form.css";

export default function ProductForm() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    code: "",
    name: "",
    description: "",
    categoryId: "",
    price: "",
    quantity: "",
    importDate: ""
  });
  const [errors, setErrors] = useState({});
  const [notify, setNotify] = useState({ type: "", message: "" });
  const navigate = useNavigate();

  useEffect(() => {
    getCategories().then(res => setCategories(res.data));
  }, []);

  // Validate form
  function validate() {
    const e = {};
    Object.entries(form).forEach(([k, v]) => {
      if (v === "" || v === null) e[k] = "Bắt buộc";
    });

    if (form.code && !/^PROD-\d{4}$/.test(form.code)) {
      e.code = "Mã phải đúng định dạng PROD-XXXX (X là số).";
    }

    if (form.categoryId && !categories.find(c => c.id === Number(form.categoryId))) {
      e.categoryId = "Thể loại không hợp lệ.";
    }

    if (form.importDate) {
      const d = new Date(form.importDate);
      const now = new Date();
      if (!isValid(d)) e.importDate = "Ngày không hợp lệ.";
      else if (d > now) e.importDate = "Ngày nhập không được lớn hơn ngày hiện tại.";
    }

    if (form.quantity && (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) <= 0)) {
      e.quantity = "Số lượng phải là số nguyên > 0.";
    }

    if (form.price && Number(form.price) <= 0) {
      e.price = "Giá phải lớn hơn 0.";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // Handle submit
  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      code: form.code,
      name: form.name,
      description: form.description,
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      quantity: Number(form.quantity),
      importDate: form.importDate
    };

    try {
      await addProduct(payload);
      setNotify({ type: "success", message: "Thêm sản phẩm thành công." });
      setTimeout(() => navigate("/"), 1500); // tự động điều hướng
    } catch (err) {
      console.error(err);
      setNotify({ type: "danger", message: "Lỗi khi thêm sản phẩm." });
    }
  }

  return (
    <div className="container mt-5">
      <div className="card shadow-sm p-4">
        <h2 className="text-center mb-4 text-primary">Thêm mới sản phẩm</h2>

        {notify.message && (
          <div className={`alert alert-${notify.type} alert-dismissible fade show`} role="alert">
            {notify.message}
            <button type="button" className="btn-close" onClick={() => setNotify({})}></button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Mã sản phẩm</label>
            <input
              type="text"
              className={`form-control ${errors.code ? "is-invalid" : ""}`}
              value={form.code}
              onChange={e => setForm({ ...form, code: e.target.value })}
            />
            {errors.code && <div className="invalid-feedback">{errors.code}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Tên sản phẩm</label>
            <input
              type="text"
              className={`form-control ${errors.name ? "is-invalid" : ""}`}
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Mô tả</label>
            <textarea
              className={`form-control ${errors.description ? "is-invalid" : ""}`}
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
            />
            {errors.description && <div className="invalid-feedback">{errors.description}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Thể loại</label>
            <select
              className={`form-select ${errors.categoryId ? "is-invalid" : ""}`}
              value={form.categoryId}
              onChange={e => setForm({ ...form, categoryId: e.target.value })}
            >
              <option value="">-- Chọn thể loại --</option>
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.categoryId && <div className="invalid-feedback">{errors.categoryId}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Giá</label>
            <input
              type="number"
              className={`form-control ${errors.price ? "is-invalid" : ""}`}
              value={form.price}
              onChange={e => setForm({ ...form, price: e.target.value })}
            />
            {errors.price && <div className="invalid-feedback">{errors.price}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Số lượng</label>
            <input
              type="number"
              className={`form-control ${errors.quantity ? "is-invalid" : ""}`}
              value={form.quantity}
              onChange={e => setForm({ ...form, quantity: e.target.value })}
            />
            {errors.quantity && <div className="invalid-feedback">{errors.quantity}</div>}
          </div>

          <div className="mb-3">
            <label className="form-label">Ngày nhập</label>
            <input
              type="date"
              className={`form-control ${errors.importDate ? "is-invalid" : ""}`}
              value={form.importDate}
              onChange={e => setForm({ ...form, importDate: e.target.value })}
            />
            {errors.importDate && <div className="invalid-feedback">{errors.importDate}</div>}
          </div>

          <button type="submit" className="btn btn-primary w-100">Thêm sản phẩm</button>
        </form>
      </div>
    </div>
  );
}
