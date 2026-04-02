import { useEffect, useState } from "react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  ListGroup,
  Row,
  Spinner,
} from "react-bootstrap";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext.jsx";

export default function CourseDetail() {
  const { id } = useParams();
  const { user, isStudent, isInstructor } = useAuth();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrollment, setEnrollment] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [myRating, setMyRating] = useState(null);
  const [ratingInput, setRatingInput] = useState(5);
  const [actionMsg, setActionMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .get(`/courses/${id}`)
      .then(({ data }) => {
        if (!cancelled) {
          setCourse(data);
          if (data.lessons?.length) {
            setSelectedLessonId(data.lessons[0]._id);
          }
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load course");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (!user || !isStudent) {
      setEnrollment(null);
      return;
    }
    let cancelled = false;
    api
      .get(`/courses/${id}/enrollment`)
      .then(({ data }) => {
        if (!cancelled) setEnrollment(data);
      })
      .catch(() => {
        if (!cancelled) setEnrollment(null);
      });
    return () => {
      cancelled = true;
    };
  }, [id, user, isStudent]);

  useEffect(() => {
    if (!user || !isStudent || !enrollment) {
      setMyRating(null);
      return;
    }
    let cancelled = false;
    api
      .get(`/courses/${id}/my-rating`)
      .then(({ data }) => {
        if (!cancelled && data?.value) {
          setMyRating(data.value);
          setRatingInput(data.value);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [id, user, isStudent, enrollment]);

  useEffect(() => {
    if (!selectedLessonId) {
      setComments([]);
      return;
    }
    let cancelled = false;
    api
      .get(`/lessons/${selectedLessonId}/comments`)
      .then(({ data }) => {
        if (!cancelled) setComments(data);
      })
      .catch(() => {
        if (!cancelled) setComments([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedLessonId]);

  const selectedLesson = course?.lessons?.find((l) => l._id === selectedLessonId);

  const progressEntry = enrollment?.lessonProgress?.find(
    (p) => p.lesson === selectedLessonId || p.lesson?._id === selectedLessonId
  );

  const handleEnroll = async () => {
    setActionMsg("");
    try {
      const { data } = await api.post(`/courses/${id}/enroll`);
      setEnrollment(data);
      setActionMsg("You are enrolled.");
    } catch (err) {
      setActionMsg(err.response?.data?.message || "Could not enroll");
    }
  };

  const toggleProgress = async (completed) => {
    if (!enrollment || !selectedLessonId) return;
    try {
      const { data } = await api.patch(
        `/enrollments/${enrollment._id}/progress`,
        {
          lessonId: selectedLessonId,
          completed,
        }
      );
      setEnrollment(data);
    } catch (err) {
      setActionMsg(err.response?.data?.message || "Could not update progress");
    }
  };

  const submitComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !selectedLessonId) return;
    try {
      await api.post(`/lessons/${selectedLessonId}/comments`, {
        text: commentText.trim(),
      });
      setCommentText("");
      const { data } = await api.get(`/lessons/${selectedLessonId}/comments`);
      setComments(data);
    } catch (err) {
      setActionMsg(err.response?.data?.message || "Could not post comment");
    }
  };

  const submitRating = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/courses/${id}/rate`, { value: ratingInput });
      setMyRating(ratingInput);
      const { data } = await api.get(`/courses/${id}`);
      setCourse(data);
      setActionMsg("Thanks for your rating.");
    } catch (err) {
      setActionMsg(err.response?.data?.message || "Could not save rating");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <Alert variant="danger">
        {error || "Course not found"}{" "}
        <Link to="/">Back to home</Link>
      </Alert>
    );
  }

  const isOwner =
    isInstructor &&
    String(user?._id || user?.id) ===
      String(course.instructor?._id || course.instructor);

  return (
    <>
      <div className="mb-3">
        <Link to="/" className="small text-muted">
          ← All courses
        </Link>
      </div>
      <Row className="g-4">
        <Col lg={8}>
          <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
            <Badge bg="secondary">{course.category || "General"}</Badge>
            {course.ratingCount > 0 && (
              <span className="text-warning small">
                ★ {course.averageRating?.toFixed(1)} ({course.ratingCount}{" "}
                ratings)
              </span>
            )}
          </div>
          <h1 className="h3">{course.title}</h1>
          <p className="text-muted">{course.description || "No description."}</p>
          <p className="small">
            Instructor: <strong>{course.instructor?.name}</strong>
          </p>

          {isOwner && (
            <Button as={Link} to="/instructor" variant="outline-primary" size="sm">
              Manage in dashboard
            </Button>
          )}

          <hr />
          <h2 className="h5">Lessons</h2>
          {course.lessons?.length === 0 ? (
            <p className="text-muted">No lessons yet.</p>
          ) : (
            <ListGroup className="mb-3">
              {course.lessons.map((l, idx) => (
                <ListGroup.Item
                  key={l._id}
                  action
                  active={selectedLessonId === l._id}
                  onClick={() => setSelectedLessonId(l._id)}
                  className="d-flex justify-content-between align-items-center"
                >
                  <span>
                    {idx + 1}. {l.title}
                  </span>
                  {enrollment?.lessonProgress?.some(
                    (p) =>
                      (p.lesson === l._id || p.lesson?._id === l._id) && p.completed
                  ) && (
                    <Badge bg="success" pill>
                      Done
                    </Badge>
                  )}
                </ListGroup.Item>
              ))}
            </ListGroup>
          )}

          {selectedLesson && (
            <Card className="mb-4">
              <Card.Body>
                <Card.Title className="h6">{selectedLesson.title}</Card.Title>
                <Card.Text style={{ whiteSpace: "pre-wrap" }}>
                  {selectedLesson.content || "No content for this lesson."}
                </Card.Text>
                {enrollment && (
                  <Form.Check
                    type="checkbox"
                    id="mark-done"
                    label="Mark lesson as completed"
                    checked={!!progressEntry?.completed}
                    onChange={(e) => toggleProgress(e.target.checked)}
                  />
                )}
              </Card.Body>
            </Card>
          )}

          <h2 className="h5">Comments on this lesson</h2>
          {isStudent && !enrollment && (
            <p className="text-muted small">
              Enroll in this course to join the discussion.
            </p>
          )}
          {isStudent && enrollment && (
            <Form onSubmit={submitComment} className="mb-3">
              <Form.Control
                as="textarea"
                rows={2}
                placeholder="Write a comment…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="mb-2"
              />
              <Button type="submit" size="sm" disabled={!commentText.trim()}>
                Post comment
              </Button>
            </Form>
          )}
          <ListGroup variant="flush">
            {comments.length === 0 ? (
              <ListGroup.Item className="text-muted border-0 px-0">
                No comments yet.
              </ListGroup.Item>
            ) : (
              comments.map((c) => (
                <ListGroup.Item key={c._id} className="px-0 border-0 border-bottom">
                  <div className="fw-semibold small">
                    {c.author?.name}{" "}
                    <span className="text-muted fw-normal">
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="small">{c.text}</div>
                </ListGroup.Item>
              ))
            )}
          </ListGroup>
        </Col>

        <Col lg={4}>
          <Card className="shadow-sm sticky-top" style={{ top: "1rem" }}>
            <Card.Body>
              <h3 className="h6">Enrollment</h3>
              {!user && (
                <p className="small text-muted mb-2">
                  <Link to="/login">Log in</Link> as a student to enroll.
                </p>
              )}
              {isInstructor && (
                <p className="small text-muted">
                  Instructors cannot enroll in courses from the UI.
                </p>
              )}
              {isStudent && (
                <>
                  {enrollment ? (
                    <p className="text-success small mb-2">You are enrolled.</p>
                  ) : (
                    <Button className="w-100 mb-2" onClick={handleEnroll}>
                      Enroll in this course
                    </Button>
                  )}
                </>
              )}
              {actionMsg && (
                <Alert variant="info" className="py-2 small mb-2">
                  {actionMsg}
                </Alert>
              )}

              {isStudent && enrollment && (
                <>
                  <hr />
                  <h3 className="h6">Rate this course</h3>
                  <Form onSubmit={submitRating}>
                    <Form.Group className="mb-2">
                      <Form.Label className="small">Stars (1–5)</Form.Label>
                      <Form.Select
                        value={ratingInput}
                        onChange={(e) =>
                          setRatingInput(Number(e.target.value))
                        }
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>
                            {n} star{n !== 1 ? "s" : ""}
                          </option>
                        ))}
                      </Form.Select>
                    </Form.Group>
                    <Button type="submit" size="sm" variant="outline-primary">
                      {myRating ? "Update rating" : "Submit rating"}
                    </Button>
                  </Form>
                </>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </>
  );
}
