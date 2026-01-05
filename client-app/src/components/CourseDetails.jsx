import React, { useState, useEffect } from 'react';
import { Container, Card, Button, Form, Badge, ListGroup, Row, Col, Modal, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';

const CourseDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [editMode, setEditMode] = useState(false);
    const [title, setTitle] = useState('');
    const [error, setError] = useState('');

    // Lesson Modal State
    const [showLessonModal, setShowLessonModal] = useState(false);
    const [currentLesson, setCurrentLesson] = useState(null); // null for create, object for edit
    const [lessonTitle, setLessonTitle] = useState('');
    const [lessonOrder, setLessonOrder] = useState(0);
    const [maxOrder, setMaxOrder] = useState(0);

    const fetchCourse = async () => {
        try {
            const response = await api.get(`/courses/${id}`);
            setCourse(response.data);
            setTitle(response.data.title);

            // Calculate max order
            const max = response.data.lessons.reduce((max, l) => Math.max(max, l.order), 0);
            setMaxOrder(max);
        } catch (error) {
            console.error(error);
            setError('Failed to load course details');
        }
    };

    useEffect(() => {
        fetchCourse();
    }, [id]);

    const handleUpdateCourse = async () => {
        try {
            await api.put(`/courses/${id}`, { title });
            setEditMode(false);
            fetchCourse();
        } catch (error) {
            setError('Failed to update course');
        }
    };

    const handlePublish = async () => {
        try {
            if (course.status === 'Draft') {
                await api.patch(`/courses/${id}/publish`);
            } else {
                await api.patch(`/courses/${id}/unpublish`);
            }
            fetchCourse();
        } catch (err) {
            setError(err.response?.data?.message || 'Action failed');
        }
    };

    const handleSaveLesson = async () => {
        try {
            if (currentLesson) {
                // Update
                await api.put(`/lessons/${currentLesson.id}`, {
                    title: lessonTitle,
                    order: parseInt(lessonOrder)
                });
            } else {
                // Create
                await api.post('/lessons', {
                    courseId: id,
                    title: lessonTitle,
                    order: parseInt(lessonOrder)
                });
            }
            setShowLessonModal(false);
            fetchCourse();
        } catch (err) {
            alert(err.response?.data?.message || 'Operation failed');
        }
    };

    const handleDeleteLesson = async (lessonId) => {
        if (window.confirm('Delete this lesson?')) {
            try {
                await api.delete(`/lessons/${lessonId}`);
                fetchCourse();
            } catch (err) {
                alert('Failed to delete lesson');
            }
        }
    };

    const handleReorder = async (lessonId, direction) => {
        try {
            await api.post(`/lessons/${lessonId}/reorder`, { direction });
            fetchCourse();
        } catch (err) {
            console.error(err);
        }
    };

    const openCreateLessonModal = () => {
        setCurrentLesson(null);
        setLessonTitle('');
        setLessonOrder(maxOrder + 1);
        setShowLessonModal(true);
    };

    const openEditLessonModal = (lesson) => {
        setCurrentLesson(lesson);
        setLessonTitle(lesson.title);
        setLessonOrder(lesson.order);
        setShowLessonModal(true);
    };

    if (!course) return <Container className="mt-4"><p>Loading...</p></Container>;

    return (
        <Container className="mt-4">
            <Button variant="outline-secondary" className="mb-3" onClick={() => navigate('/')}>
                &larr; Back to Courses
            </Button>

            {error && <Alert variant="danger" onClose={() => setError('')} dismissible>{error}</Alert>}

            <Card className="mb-4">
                <Card.Body>
                    <div className="d-flex justify-content-between align-items-start">
                        <div style={{ flex: 1 }}>
                            {editMode ? (
                                <Form.Group className="mb-2">
                                    <Form.Control
                                        size="lg"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                    />
                                </Form.Group>
                            ) : (
                                <h2>{course.title} <Badge bg={course.status === 'Published' ? 'success' : 'secondary'}>{course.status}</Badge></h2>
                            )}
                            <p className="text-muted">
                                Created: {new Date(course.createdAt).toLocaleDateString()} |
                                Lessons: {course.lessons.length}
                            </p>
                        </div>
                        <div>
                            {editMode ? (
                                <>
                                    <Button variant="success" className="me-2" onClick={handleUpdateCourse}>Save</Button>
                                    <Button variant="secondary" onClick={() => setEditMode(false)}>Cancel</Button>
                                </>
                            ) : (
                                <>
                                    <Button variant="outline-primary" className="me-2" onClick={() => setEditMode(true)}>Edit Title</Button>
                                    <Button
                                        variant={course.status === 'Draft' ? 'success' : 'warning'}
                                        onClick={handlePublish}
                                    >
                                        {course.status === 'Draft' ? 'Publish' : 'Unpublish'}
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </Card.Body>
            </Card>

            <h3>Lessons</h3>
            <Button className="mb-3" onClick={openCreateLessonModal}>Add Lesson</Button>

            <ListGroup>
                {course.lessons.length === 0 && <p className="text-muted">No lessons yet.</p>}
                {course.lessons.map((lesson, index) => (
                    <ListGroup.Item key={lesson.id} className="d-flex justify-content-between align-items-center">
                        <div>
                            <Badge bg="secondary" className="me-2">#{lesson.order}</Badge>
                            <span className="fw-bold">{lesson.title}</span>
                        </div>
                        <div>
                            <Button
                                variant="light" size="sm" className="me-1"
                                disabled={index === 0}
                                onClick={() => handleReorder(lesson.id, 'up')}
                            >
                                ▲
                            </Button>
                            <Button
                                variant="light" size="sm" className="me-2"
                                disabled={index === course.lessons.length - 1}
                                onClick={() => handleReorder(lesson.id, 'down')}
                            >
                                ▼
                            </Button>
                            <Button
                                variant="outline-primary" size="sm" className="me-1"
                                onClick={() => openEditLessonModal(lesson)}
                            >
                                Edit
                            </Button>
                            <Button
                                variant="outline-danger" size="sm"
                                onClick={() => handleDeleteLesson(lesson.id)}
                            >
                                Delete
                            </Button>
                        </div>
                    </ListGroup.Item>
                ))}
            </ListGroup>

            {/* Lesson Modal */}
            <Modal show={showLessonModal} onHide={() => setShowLessonModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{currentLesson ? 'Edit Lesson' : 'Add New Lesson'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Title</Form.Label>
                        <Form.Control
                            type="text"
                            value={lessonTitle}
                            onChange={(e) => setLessonTitle(e.target.value)}
                        />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Order</Form.Label>
                        <Form.Control
                            type="number"
                            value={lessonOrder}
                            onChange={(e) => setLessonOrder(e.target.value)}
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowLessonModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleSaveLesson}>Save</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default CourseDetails;
