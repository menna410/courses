import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Card,
  Col,
  Collapse,
  Form,
  Row,
  Spinner,
} from "react-bootstrap";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function InstructorDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Web Development");
  const [submitting, setSubmitting] = useState(false);
  const [openCourseId, setOpenCourseId] = useState(null);
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonContent, setLessonContent] = useState("");
  const [lessonOrder, setLessonOrder] = useState(0);

  const load = async () => {
    const { data } = await api.get("/courses/instructor/mine");
    setCourses(data);
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .get("/courses/instructor/mine")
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
  }, []);

  const createCourse = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.post("/courses", {
        title,
        description,
        category: category || "General",
      });
      setTitle("");
      setDescription("");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create course");
    } finally {
      setSubmitting(false);
    }
  };

  const addLesson = async (courseId) => {
    setError("");
    try {
      await api.post(`/courses/${courseId}/lessons`, {
        title: lessonTitle,
        content: lessonContent,
        order: Number(lessonOrder) || 0,
      });
      setLessonTitle("");
      setLessonContent("");
      setLessonOrder(0);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add lesson");
    }
  };

  const deleteCourse = async (courseId) => {
    if (!window.confirm("Delete this course and all its lessons?")) return;
    setError("");
    try {
      await api.delete(`/courses/${courseId}`);
      await load();
      setOpenCourseId(null);
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <>
      <h1 className="h3 mb-4">Instructor dashboard</h1>
      {error && <Alert variant="danger">{error}</Alert>}

      <Row className="g-4 mb-4">
        <Col lg={6}>
          <Card className="shadow-sm">
            <Card.Body>
              <Card.Title className="h5">Create a new course</Card.Title>
              <Form onSubmit={createCourse}>
                <Form.Group className="mb-2">
                  <Form.Label>Title</Form.Label>
                  <Form.Control
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Category</Form.Label>
                  <Form.Control
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Data Science"
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </Form.Group>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Saving…" : "Create course"}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col lg={6}>
          <Card className="bg-light border-0">
            <Card.Body>
              <Card.Title className="h6">Tips</Card.Title>
              <ul className="small text-muted mb-0 ps-3">
                <li>Add clear lesson titles and short content for each step.</li>
                <li>Students see lessons in order; use the order field when adding.</li>
                <li>You can open a course below to add lessons.</li>
              </ul>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <h2 className="h5 mb-3">Your courses</h2>
      {courses.length === 0 ? (
        <p className="text-muted">You have not created any courses yet.</p>
      ) : (
        courses.map((c) => (
          <Card key={c._id} className="mb-3 shadow-sm">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                <div>
                  <Card.Title className="h6 mb-1">{c.title}</Card.Title>
                  <div className="small text-muted mb-1">{c.category}</div>
                  <p className="small mb-0">{c.description}</p>
                </div>
                <div className="d-flex gap-2">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    as={Link}
                    to={`/courses/${c._id}`}
                  >
                    View
                  </Button>
                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() =>
                      setOpenCourseId(openCourseId === c._id ? null : c._id)
                    }
                  >
                    {openCourseId === c._id ? "Hide" : "Add lesson"}
                  </Button>
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => deleteCourse(c._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
              <Collapse in={openCourseId === c._id}>
                <div className="mt-3 pt-3 border-top">
                  <Form
                    onSubmit={(e) => {
                      e.preventDefault();
                      addLesson(c._id);
                    }}
                  >
                    <Row className="g-2">
                      <Col md={6}>
                        <Form.Control
                          placeholder="Lesson title"
                          value={lessonTitle}
                          onChange={(e) => setLessonTitle(e.target.value)}
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <Form.Control
                          type="number"
                          min={0}
                          placeholder="Order"
                          value={lessonOrder}
                          onChange={(e) => setLessonOrder(e.target.value)}
                        />
                      </Col>
                    </Row>
                    <Form.Control
                      as="textarea"
                      className="mt-2"
                      rows={2}
                      placeholder="Lesson content"
                      value={lessonContent}
                      onChange={(e) => setLessonContent(e.target.value)}
                    />
                    <Button type="submit" size="sm" className="mt-2">
                      Save lesson
                    </Button>
                  </Form>
                </div>
              </Collapse>
            </Card.Body>
          </Card>
        ))
      )}
    </>
  );
}
