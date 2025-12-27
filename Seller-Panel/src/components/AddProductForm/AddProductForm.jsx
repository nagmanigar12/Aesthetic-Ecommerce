import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addProduct } from "../../Redux/productSlice";
import { fetchCategories } from "../../Redux/categorySlice";
import Select from "react-select";
import { useNavigate } from "react-router-dom";
import styles from "./AddProductForm.module.css";


export default function AddProductForm() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // fetch categories from redux
  const { data: categories, loading: categoryLoading } = useSelector(
    (state) => state.categories
  );

  const { loading, error } = useSelector((state) => state.products);
  const { seller } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    originalPrice: "",
    discount: "",
    category: "",
    subcategory: "",
    rating: 1,
    inStock: "",
    tags: [],
    images: [],
  });

  // fetch categories on mount
  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  // transform categories into react-select format
  const categoryOptions =
    categories?.map((cat) => ({
      value: cat.name,
      label: cat.name,
      subcategories: cat.subcategories,
    })) || [];

  // find selected category object
const selectedCategoryObj = categoryOptions.find(
  (c) => c.value === formData.category
);

// subcategories
const subcategoryOptions =
  selectedCategoryObj?.subcategories?.map((sub) => ({
    value: sub.name,
    label: sub.name
  })) || [];

// dynamic: find selected subcategory object
const selectedSubcategoryObj =
  selectedCategoryObj?.subcategories?.find(
    (sub) => sub.name === formData.subcategory
  ) || null;

// dynamic tags from backend
const tagOptions =
  selectedSubcategoryObj?.keywords?.map((kw) => ({
    value: kw,
    label: kw
  })) || [];

  const customSelectStyles = {
  control: (base, state) => ({
    ...base,
    borderColor: state.isFocused ? "#20BFA5" : "#ccc",
    boxShadow: state.isFocused ? "0 0 0 1px #20BFA5" : "none",
    "&:hover": { borderColor: "#20BFA5" },
    borderRadius: "6px",
    padding: "2px",
    cursor: "pointer"
  }),

  option: (base, state) => ({
    ...base,
    backgroundColor: state.isFocused
      ? "#20BFA520"
      : state.isSelected
      ? "#20BFA5"
      : "white",
    color: state.isSelected ? "white" : "#333",
    cursor: "pointer",
    padding: "10px 12px",
    "&:hover": { backgroundColor: "#20BFA530", color: "#20BFA5" }
  }),

  // SELECTED TAG CHIP
  multiValue: (base) => ({
    ...base,
    backgroundColor: "#20BFA540", // soft mint chip
    borderRadius: "6px",
    padding: "2px 4px"
  }),

  multiValueLabel: (base) => ({
    ...base,
    color: "#0F6F60", // deeper green text
    fontWeight: 500
  }),

  multiValueRemove: (base) => ({
    ...base,
    color: "#0F6F60",
    ":hover": {
      backgroundColor: "#20BFA5",
      color: "white",
    }
  })
};

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;

    let updatedData = { ...formData };

    if (type === "file") {
      updatedData.images = Array.from(files);
    } else {
      updatedData[name] = value;

      if (name === "price" || name === "originalPrice") {
        const priceNum =
          name === "price" ? parseFloat(value) : parseFloat(updatedData.price);
        const originalPriceNum =
          name === "originalPrice"
            ? parseFloat(value)
            : parseFloat(updatedData.originalPrice);

        updatedData.discount =
          originalPriceNum && priceNum
            ? Math.round(((originalPriceNum - priceNum) / originalPriceNum) * 100)
            : "";
      }
    }

    setFormData(updatedData);
  };

  const handleTagsChange = (selectedOptions) => {
    setFormData({
      ...formData,
      tags: selectedOptions ? selectedOptions.map((opt) => opt.value) : [],
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const requiredFields = [
      "name",
      "description",
      "price",
      "originalPrice",
      "discount",
      "category",
      "subcategory",
      "rating",
      "inStock",
      "images",
    ];

    for (let field of requiredFields) {
      if (
        !formData[field] ||
        (Array.isArray(formData[field]) && formData[field].length === 0)
      ) {
        alert(`Please fill the required field: ${field}`);
        return;
      }
    }

    const productData = {
      ...formData,
      sellerId: seller?._id,
    };

    dispatch(addProduct(productData)).then((result) => {
      if (result.meta.requestStatus === "fulfilled") {
        navigate("/my-products");
      }
    });
  };

  

  return (
    <div className={styles["page-container"]}>
      <div className={styles["add-product"]}>
        <div className={styles["form-top-bar"]}>
          <h2>Add Product</h2>
          <button
            className={styles["close-btn"]}
            onClick={() => navigate(-1)}
            title="Go back"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles["product-form"]}>
          <label>Product Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <label>Product Description *</label>
          <textarea
            className={styles["big-textarea"]}
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
          />

          <div className={styles["form-row"]}>
            <div className={styles["form-col"]}>
              <label>Price *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles["form-col"]}>
              <label>Original Price *</label>
              <input
                type="number"
                name="originalPrice"
                value={formData.originalPrice}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles["form-col"]}>
              <label>Discount % *</label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                readOnly
              />
            </div>
          </div>

          {/* CATEGORY AND SUBCATEGORY */}
          <div className={styles["form-row"]}>
            <div className={styles["form-col"]}>
              <label>Category *</label>
              <Select
                name="category"
                isLoading={categoryLoading}
                options={categoryOptions}
                value={
                  formData.category
                    ? {
                        value: formData.category,
                        label: formData.category,
                      }
                    : null
                }
                onChange={(selected) =>
                  setFormData({
                    ...formData,
                    category: selected.value,
                    subcategory: "",
                  })
                }
                placeholder="-- Select Category --"
                styles={customSelectStyles}
              />
            </div>

            <div className={styles["form-col"]}>
              <label>Subcategory *</label>
              <Select
                name="subcategory"
                options={subcategoryOptions}
                value={
                  formData.subcategory
                    ? {
                        value: formData.subcategory,
                        label: formData.subcategory,
                      }
                    : null
                }
                onChange={(selected) =>
                  setFormData({
                    ...formData,
                    subcategory: selected.value,
                  })
                }
                placeholder="-- Select Subcategory --"
                isDisabled={!formData.category}
                styles={customSelectStyles}
              />
            </div>
          </div>

      
          {/* TAGS */}
          <div className={styles["form-row"]}>
            <div className={styles["form-col"]}>
              <label>Tags *</label>
              <Select
                isMulti
                name="tags"
                options={tagOptions}
                onChange={handleTagsChange}
                value={formData.tags.map((tag) => ({
                  value: tag,
                  label: tag
                }))}
                placeholder={
                  formData.subcategory
                    ? "Select relevant tags"
                    : "Select a subcategory first"
                }
                isDisabled={!formData.subcategory}
                styles={customSelectStyles}
              />
            </div>
          </div>

          <div className={styles["form-row"]}>
            <div className={styles["form-col"]}>
              <label>Rating (1-5) *</label>
              <input
                type="number"
                min="1"
                max="5"
                name="rating"
                value={formData.rating}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles["form-col"]}>
              <label>In Stock *</label>
              <input
                type="number"
                name="inStock"
                value={formData.inStock}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles["form-col"]}>
              <label>Images *</label>
              <input type="file" name="images" multiple onChange={handleChange} />
            </div>
          </div>

          <button
            type="submit"
            className={styles["publish-btn"]}
            disabled={loading}
          >
            {loading ? "Submitting for Review..." : "Submit for Review"}
          </button>

          {error && <p style={{ color: "red" }}>❌ {error}</p>}
        </form>
      </div>
    </div>
  );
}