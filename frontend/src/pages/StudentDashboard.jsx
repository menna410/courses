import { useEffect, useState } from "react";
import { Badge, Card, Col, ProgressBar, Row, Spinner } from "react-bootstrap";
import { Link } from "react-router-dom";
import { api } from "../api/client";

export default function StudentDashboard() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    api
      .get("/enrollments/me")
      .then(({ data }) => {
        if (!cancelled) setEnrollments(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || "Failed to load enrollments");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <Spinner animation="border" variant="primary" />
      </div>
    );
  }

  return (
    <>
      <h1 className="h3 mb-4">My learning</h1>
      {error && <p className="text-danger">{error}</p>}
      {enrollments.length === 0 ? (
        <Card className="shadow-sm">
          <Card.Body>
            <p className="text-muted mb-2">You are not enrolled in any courses.</p>
            <Link to="/">Browse courses</Link>
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-4">
          {enrollments.map((e) => (
            <Col key={e._id} md={6}>
              <Card className="h-100 shadow-sm">
                <Card.Body className="d-flex flex-column">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                    <Card.Title className="h6 mb-0">
                      {e.course?.title || "Course"}
                    </Card.Title>
                    {e.course?.averageRating > 0 && (
                      <Badge bg="warning" text="dark">
                        ★ {e.course.averageRating?.toFixed(1)}
                      </Badge>
                    )}
                  </div>
                  <Card.Text className="small text-muted flex-grow-1">
                    {e.course?.description?.slice(0, 120)}
                    {(e.course?.description?.length || 0) > 120 ? "…" : ""}
                  </Card.Text>
                  <div className="mb-2">
                    <div className="d-flex justify-content-between small mb-1">
                      <span>Progress</span>
                      <span>{e.progressPercent ?? 0}%</span>
                    </div>
                    <ProgressBar
                      now={e.progressPercent ?? 0}
                      label={`${e.progressPercent ?? 0}%`}
                      visuallyHidden
                    />
                  </div>
                  <div className="small text-muted mb-2">
                    {e.lessonCount ?? 0} lessons
                  </div>
                  <Link to={`/courses/${e.course?._id}`} className="btn btn-primary btn-sm mt-auto align-self-start">
                    Continue
                  </Link>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
