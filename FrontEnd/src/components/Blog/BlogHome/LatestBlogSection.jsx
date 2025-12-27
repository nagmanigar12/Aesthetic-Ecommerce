import { Link } from "react-router-dom";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchBlogs } from "../../../Redux/blogSlice";
import "./BlogHome.css";

const CARDS_PER_SLIDE = 4;
const CARDS_PER_GROUP = 8;
const AUTO_SLIDE_INTERVAL = 4500;

const LatestBlogSection = () => {
  const dispatch = useDispatch();
  const { blogs = [], loading, error } = useSelector((state) => state.blogs);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    dispatch(fetchBlogs());
  }, [dispatch]);

  // Create slides (4 cards each)
  const slides = useMemo(() => {
    if (!Array.isArray(blogs) || blogs.length === 0) return [];
    const grouped = [];
    for (let i = 0; i < blogs.length; i += CARDS_PER_SLIDE) {
      grouped.push(blogs.slice(i, i + CARDS_PER_SLIDE));
    }
    return grouped;
  }, [blogs]);

  // Calculate which group (8 cards = 2 slides) each slide belongs to
  const getGroupIndex = useCallback((slideIndex) => {
    return Math.floor(slideIndex / 2);
  }, []);

  // Auto-slide logic: cycle within group, then move to next group
  useEffect(() => {
    if (slides.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlideIndex((prev) => {
        const currentGroup = getGroupIndex(prev);
        const isSecondSlideInGroup = prev % 2 === 1;
        const totalGroups = Math.ceil(slides.length / 2);

        if (isSecondSlideInGroup) {
          // Move to next group's first slide
          const nextGroup = (currentGroup + 1) % totalGroups;
          const nextSlide = nextGroup * 2;
          // Make sure we don't exceed available slides
          return nextSlide < slides.length ? nextSlide : 0;
        } else {
          // Move to second slide in current group (if exists)
          const nextSlide = prev + 1;
          return nextSlide < slides.length ? nextSlide : 0;
        }
      });
    }, AUTO_SLIDE_INTERVAL);

    return () => clearInterval(interval);
  }, [slides.length, getGroupIndex]);

  // Reset to first slide when blogs change
  useEffect(() => {
    setCurrentSlideIndex(0);
  }, [blogs.length]);

  const resolveImageSrc = (imagePath) => {
    if (!imagePath) return null;
    if (imagePath.startsWith("http")) return imagePath;
    const baseUrl = import.meta.env.VITE_API_URL || "";
    return `${baseUrl}${imagePath}`;
  };

  const handlePrev = () => {
    if (slides.length === 0) return;
    setCurrentSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length === 0) return;
    setCurrentSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlideIndex(index);
  };

  if (loading) return <div className="loading-state">Loading blogs...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;
  if (slides.length === 0) return <div className="empty-state">No blogs found.</div>;

  return (
    <section className="latest-blog-section">
      <h2>Latest Blogs</h2>

      <div className="blog-slider">
        {slides.length > 1 && (
          <>
            <button
              className="slider-control slider-control--left"
              onClick={handlePrev}
              aria-label="Previous slide"
            >
              ‹
            </button>
            <button
              className="slider-control slider-control--right"
              onClick={handleNext}
              aria-label="Next slide"
            >
              ›
            </button>
          </>
        )}

        <div className="blog-slider-window">
          <div
            className="blog-slider-track"
            style={{ transform: `translateX(-${currentSlideIndex * 100}%)` }}
          >
            {slides.map((group, slideIndex) => (
              <div className="blog-slide" key={slideIndex}>
                {group.map((blog) => {
                  const imageSrc = resolveImageSrc(blog.image);
                  return (
                    <article className="blog-card" key={blog._id}>
                    <Link to={`/blogs/${blog._id}`} key={blog._id} className="blog-card-link">
                        {imageSrc && (
                          <div className="blog-cover-wrapper">
                            <img
                              className="blog-cover"
                              src={imageSrc}
                              alt={blog.title}
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div className="blog-content">
                          <h2>{blog.title}</h2>
                          {/* <h3>{blog.author}</h3> */}
                          <p>{blog.content?.slice(0, 100)}...</p>
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Slide Indicators - moved outside blog-slider */}
      {slides.length > 1 && (
        <div className="slide-indicators">
          {slides.map((_, index) => (
            <button
              key={index}
              className={`slide-indicator ${index === currentSlideIndex ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default LatestBlogSection;