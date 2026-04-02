import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  Card,
  Col,
  Form,
  InputGroup,
  Row,
  Spinner,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const params = useMemo(() => {
    const p = new URLSearchParams();
    if (search.trim()) p.set("search", search.trim());
    if (category) p.set("category", category);
    return p;
  }, [search, category]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get("/courses/categories");
        if (!cancelled) setCategories(data);
      } catch {
        if (!cancelled) setCategories([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    const q = params.toString();
    api
      .get(q ? `/courses?${q}` : "/courses")
      .then(({ data }) => {
        if (!cancelled) setCourses(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load courses");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [params]);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
        <div>
          <h1 className="h3 mb-1">Browse courses</h1>
          <p className="text-muted mb-0">
            Search by title or filter by category.
          </p>
        </div>
      </div>

      <Row className="g-3 mb-4">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              placeholder="Search courses…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="outline-secondary" type="button" disabled>
              Search
            </Button>
          </InputGroup>
        </Col>
        <Col md={4}>
          <Form.Select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Category"
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Form.Select>
        </Col>
      </Row>

      {error && <p className="text-danger">{error}</p>}
      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" role="status" variant="primary" />
        </div>
      ) : (
        <Row className="g-4">
          {courses.length === 0 ? (
            <Col>
              <p className="text-muted">No courses match your filters.</p>
            </Col>
          ) : (
            courses.map((c) => (
              <Col key={c._id} md={6} lg={4}>
                <Card className="h-100 card-hover shadow-sm">
                  <Card.Body className="d-flex flex-column">
                    <div className="mb-2">
                      <Badge bg="secondary" className="me-2">
                        {c.category || "General"}
                      </Badge>
                      {c.ratingCount > 0 && (
                        <span className="small text-warning">
                          ★ {c.averageRating?.toFixed(1)} ({c.ratingCount})
                        </span>
                      )}
                    </div>
                    <Card.Title className="fs-5">{c.title}</Card.Title>
                    <Card.Text className="text-muted small flex-grow-1 text-truncate-3" style={{ minHeight: "3rem" }}>
                      {c.description || "No description."}
                    </Card.Text>
                    <div className="small text-muted mb-2">
                      Instructor: {c.instructor?.name || "—"}
                    </div>
                    <Button
                      as={Link}
                      to={`/courses/${c._id}`}
                      variant="primary"
                      size="sm"
                      className="mt-auto align-self-start"
                    >
                      View course
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))
          )}
        </Row>
      )}
    </>
  );
}
