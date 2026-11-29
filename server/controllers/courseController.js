import Quiz from '../models/Quiz.js';
import Course from '../models/Course.js';
import { manuallyTrackUsage } from '../middleware/subscription.js';

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private
export const createCourse = async (req, res) => {
  try {
    // Define available patterns
    const patterns = [
      'bg-pattern-1', 'bg-pattern-2', 'bg-pattern-3', 'bg-pattern-4', 'bg-pattern-5',
      'bg-pattern-6', 'bg-pattern-7', 'bg-pattern-8', 'bg-pattern-9', 'bg-pattern-10'
    ];
    
    // Select a random pattern
    const randomPattern = patterns[Math.floor(Math.random() * patterns.length)];
    
    const course = await Course.create({
      name: req.body.name,
      user: req.user._id,
      pattern: randomPattern
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get all courses for logged in user
// @route   GET /api/courses
// @access  Private
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find({ user: req.user._id });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

// @desc    Get single course
// @route   GET /api/courses/:id
// @access  Private
export const getCourse = async (req, res) => {
    try {
      const course = await Course.findById(req.params.id);
      
      if (!course) {
        return res.status(404).json({ error: 'Course not found' });
      }
  
      // Verify course belongs to user
      if (course.user.toString() !== req.user._id.toString()) {
        return res.status(401).json({ error: 'Not authorized' });
      }
  
      res.json(course);
    } catch (error) {
      res.status(500).json({ error: 'Server error' });
    }
  };

// @desc    Update course units
// @route   PUT /api/courses/:id
// @access  Private
export const updateCourse = async (req, res) => {
  try {
    const { units } = req.body;
    const courseId = req.params.id;

    const course = await Course.findById(courseId);
    
    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    // Verify course belongs to user
    if (course.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ error: 'Not authorized' });
    }

    // Update course units
    course.units = units;
    await course.save();

    res.json(course);
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ error: error.message });
  }
};

export const deleteCourse = async (req, res) => {
    try {
      const courseId = req.params.id;
      const userId = req.user._id;
  
      // Delete course and associated quizzes
      await Course.findByIdAndDelete(courseId);
      await Quiz.deleteMany({ course: courseId });
  
      // Decrement course creation usage counter
      await manuallyTrackUsage(userId, 'coursesCreated', -1);
  
      // Return remaining courses for the user
      const remainingCourses = await Course.find({ user: userId });
      res.json(remainingCourses); // Return updated list
  
    } catch (error) {
      console.error('Delete course error:', error);
      res.status(500).json({ error: error.message });
    }
};