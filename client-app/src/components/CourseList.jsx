import React, { useState, useEffect } from 'react';
import { Table, Container, Button, Row, Col, Form, Badge, Pagination, Modal } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../api/axiosConfig';

const CourseList = () => {
    const [courses, setCourses] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newCourseTitle, setNewCourseTitle] = useState('');

    const fetchCourses = async () => {
        try {
            const response = await api.get('/courses/search', {
                params: {
                    q: searchTerm,
                    status: statusFilter || undefined,
                    page: page,
                    pageSize: 10
                }
            });
            setCourses(response.data.courses);
            setTotalPages(response.data.totalPages);
        } catch (error) {
            console.error("Error fetching courses", error);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, [page, searchTerm, statusFilter]);

    const handleCreateCourse = async () => {
        try {
            await api.post('/courses', { title: newCourseTitle });
            setShowCreateModal(false);
            setNewCourseTitle('');
            fetchCourses();
        } catch (error) {
            alert('Failed to create course');
        }
    };

    const handleDeleteCourse = async (id) => {
        if (window.confirm('Are you sure you want to delete this course?')) {
            try {
                await api.delete(`/courses/${id}`);
                fetchCourses();
            } catch (error) {
                alert('Failed to delete course');
            }
        }
    };

    return (
        <Container className="mt-4">
            <Row className="mb-4">
                <Col><h2>Courses</h2></Col>
                <Col className="text-end">
                    <Button onClick={() => setShowCreateModal(true)}>Create New Course</Button>
                </Col>
            </Row>

            <Row className="mb-3">
                <Col md={4}>
                    <Form.Control
                        type="text"
                        placeholder="Search courses..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </Col>
                <Col md={3}>
                    <Form.Select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="Draft">Draft</option>
                        <option value="Published">Published</option>
                    </Form.Select>
                </Col>
            </Row>

            <Table striped bordered hover>
                <thead>
                    <tr>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Lessons</th>
                        <th>Created At</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {courses.map(course => (
                        <tr key={course.id}>
                            <td>{course.title}</td>
                            <td>
                                <Badge bg={course.status === 'Published' ? 'success' : 'secondary'}>
                                    {course.status}
                                </Badge>
                            </td>
                            <td>{course.lessonCount}</td>
                            <td>{new Date(course.createdAt).toLocaleDateString()}</td>
                            <td>
                                <Link to={`/courses/${course.id}`}>
                                    <Button variant="info" size="sm" className="me-2">Details</Button>
                                </Link>
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => handleDeleteCourse(course.id)}
                                >
                                    Delete
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Pagination className="justify-content-center">
                <Pagination.Prev onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} />
                {[...Array(totalPages)].map((_, idx) => (
                    <Pagination.Item
                        key={idx + 1}
                        active={idx + 1 === page}
                        onClick={() => setPage(idx + 1)}
                    >
                        {idx + 1}
                    </Pagination.Item>
                ))}
                <Pagination.Next onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} />
            </Pagination>

            {/* Create Course Modal */}
            <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Create New Course</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group>
                        <Form.Label>Course Title</Form.Label>
                        <Form.Control
                            type="text"
                            value={newCourseTitle}
                            onChange={(e) => setNewCourseTitle(e.target.value)}
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowCreateModal(false)}>Cancel</Button>
                    <Button variant="primary" onClick={handleCreateCourse}>Create</Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default CourseList;
