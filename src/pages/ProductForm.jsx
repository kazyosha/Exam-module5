import React, { useEffect, useState } from "react";
import { getCategories, addProduct } from "../api/api";
import { useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

import "bootstrap/dist/css/bootstrap.min.css";
import "../styles/Form.css";

export default function ProductForm() {
  const [categories, setCategories] = useState([]);
  const [notify, setNotify] = useState({ type: "", message: "" });
  const navigate = useNavigate();

  useEffect(() => {
    getCategories().then(res => setCategories(res.data));
  }, []);

  // Validation schema với Yup
  const validationSchema = Yup.object().shape({
    code: Yup.string()
      .required("Bắt buộc")
      .matches(/^PROD-\d{4}$/, "Mã phải đúng định dạng PROD-XXXX (X là số)."),
    name: Yup.string().required("Bắt buộc"),
    description: Yup.string().required("Bắt buộc"),
    categoryId: Yup.number()
      .required("Bắt buộc")
      .oneOf(categories.map(c => c.id), "Thể loại không hợp lệ."),
    price: Yup.number()
      .required("Bắt buộc")
      .moreThan(0, "Giá phải lớn hơn 0."),
    quantity: Yup.number()
      .required("Bắt buộc")
      .integer("Số lượng phải là số nguyên.")
      .moreThan(0, "Số lượng phải > 0."),
    importDate: Yup.date()
      .required("Bắt buộc")
      .max(new Date(), "Ngày nhập không được lớn hơn ngày hiện tại.")
  });

  const initialValues = {
    code: "",
    name: "",
    description: "",
    categoryId: "",
    price: "",
    quantity: "",
    importDate: ""
  };

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      const payload = {
        ...values,
        categoryId: Number(values.categoryId),
        price: Number(values.price),
        quantity: Number(values.quantity)
      };
      await addProduct(payload);
      setNotify({ type: "success", message: "Thêm sản phẩm thành công." });
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      console.error(err);
      setNotify({ type: "danger", message: "Lỗi khi thêm sản phẩm." });
    } finally {
      setSubmitting(false);
    }
  };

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

        <Formik
          initialValues={initialValues}
          validationSchema={validationSchema}
          onSubmit={handleSubmit}
          enableReinitialize
        >
          {({ isSubmitting }) => (
            <Form>
              <div className="mb-3">
                <label className="form-label">Mã sản phẩm</label>
                <Field
                  type="text"
                  name="code"
                  className="form-control"
                />
                <ErrorMessage name="code" component="div" className="invalid-feedback d-block" />
              </div>

              <div className="mb-3">
                <label className="form-label">Tên sản phẩm</label>
                <Field
                  type="text"
                  name="name"
                  className="form-control"
                />
                <ErrorMessage name="name" component="div" className="invalid-feedback d-block" />
              </div>

              <div className="mb-3">
                <label className="form-label">Mô tả</label>
                <Field
                  as="textarea"
                  name="description"
                  className="form-control"
                />
                <ErrorMessage name="description" component="div" className="invalid-feedback d-block" />
              </div>

              <div className="mb-3">
                <label className="form-label">Thể loại</label>
                <Field as="select" name="categoryId" className="form-select">
                  <option value="">-- Chọn thể loại --</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Field>
                <ErrorMessage name="categoryId" component="div" className="invalid-feedback d-block" />
              </div>

              <div className="mb-3">
                <label className="form-label">Giá</label>
                <Field type="number" name="price" className="form-control" />
                <ErrorMessage name="price" component="div" className="invalid-feedback d-block" />
              </div>

              <div className="mb-3">
                <label className="form-label">Số lượng</label>
                <Field type="number" name="quantity" className="form-control" />
                <ErrorMessage name="quantity" component="div" className="invalid-feedback d-block" />
              </div>

              <div className="mb-3">
                <label className="form-label">Ngày nhập</label>
                <Field type="date" name="importDate" className="form-control" />
                <ErrorMessage name="importDate" component="div" className="invalid-feedback d-block" />
              </div>

              <button type="submit" className="btn btn-primary w-100" disabled={isSubmitting}>
                Thêm sản phẩm
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
