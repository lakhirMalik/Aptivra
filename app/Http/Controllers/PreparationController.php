<?php

namespace App\Http\Controllers;

use App\Models\JobFamily;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

// Controller for Candidate Career Preparation (SRS C05)
// Allows candidates to study required skills and take practice tests
// without needing to apply to a specific job vacancy first.
class PreparationController extends Controller
{
    // Display the preparation page with roles and practice questions
    public function index(Request $request): Response
    {
        // Block employers from accessing candidate preparation
        abort_if(
            $request->user()->isEmployer() && ! $request->user()->is_admin,
            403,
            'Career preparation is only available for candidate accounts.'
        );

        // Fetch the 3 standard job families from database
        $roleList = JobFamily::query()->get(['id', 'name', 'slug']);

        // Define simple practice questions for viva demonstration
        $practiceQuestions = [
            'frontend' => [
                'roleName' => 'Frontend Development',
                'description' => 'Focuses on user interface, responsive design, and browser performance.',
                'requiredSkills' => ['HTML5 / Semantic markup', 'CSS3 & Flexbox / Grid', 'JavaScript (ES6+)', 'React or modern UI framework', 'State management & REST API consumption'],
                'questions' => [
                    [
                        'id' => 1,
                        'question' => 'What is the purpose of the useState hook in React?',
                        'options' => ['To manage local component state', 'To connect directly to the database', 'To style HTML elements', 'To create backend server routes'],
                        'correctAnswer' => 0,
                    ],
                    [
                        'id' => 2,
                        'question' => 'Which CSS display property allows aligning items in a 1-dimensional row or column?',
                        'options' => ['display: block', 'display: flex', 'display: inline', 'display: static'],
                        'correctAnswer' => 1,
                    ],
                    [
                        'id' => 3,
                        'question' => 'What does semantic HTML mean?',
                        'options' => ['Using random tags for faster rendering', 'Using HTML tags that describe the meaning of their content (like <header>, <nav>, <article>)', 'Writing CSS inside HTML tags', 'Compiling HTML to machine code'],
                        'correctAnswer' => 1,
                    ],
                    [
                        'id' => 4,
                        'question' => 'What is the virtual DOM in React?',
                        'options' => ['A lightweight JavaScript representation of the actual DOM in memory', 'A cloud database for storing images', 'A browser extension for debugging', 'A CSS preprocessor'],
                        'correctAnswer' => 0,
                    ],
                    [
                        'id' => 5,
                        'question' => 'How do you handle asynchronous data fetching in a React functional component?',
                        'options' => ['Using the useEffect hook', 'Using CSS keyframes', 'Using standard HTML anchor tags', 'Using localStorage synchronously in the return block'],
                        'correctAnswer' => 0,
                    ],
                ],
            ],
            'backend' => [
                'roleName' => 'Backend Development',
                'description' => 'Focuses on server architecture, database design, APIs, and security.',
                'requiredSkills' => ['PHP / Laravel or Python / Node', 'Relational Databases (PostgreSQL / MySQL)', 'RESTful API Design & HTTP status codes', 'Authentication & Role-Based Access Control', 'Data validation and error handling'],
                'questions' => [
                    [
                        'id' => 1,
                        'question' => 'Which HTTP status code signifies that a resource was successfully created?',
                        'options' => ['200 OK', '201 Created', '404 Not Found', '500 Server Error'],
                        'correctAnswer' => 1,
                    ],
                    [
                        'id' => 2,
                        'question' => 'Why should user passwords never be stored in plain text?',
                        'options' => ['To save disk space', 'For security: passwords should always be hashed with bcrypt/argon2 to protect against data breaches', 'Because databases cannot store text', 'To make login requests faster'],
                        'correctAnswer' => 1,
                    ],
                    [
                        'id' => 3,
                        'question' => 'What is the role of middleware in a web framework like Laravel?',
                        'options' => ['To inspect and filter incoming HTTP requests before they reach the controller (e.g. checking authentication)', 'To design front-end buttons', 'To install npm packages', 'To convert SQL queries into HTML tables'],
                        'correctAnswer' => 0,
                    ],
                    [
                        'id' => 4,
                        'question' => 'What does an INNER JOIN do in SQL?',
                        'options' => ['Combines all rows regardless of match', 'Returns only records that have matching values in both tables', 'Deletes duplicate rows', 'Creates a new database table'],
                        'correctAnswer' => 1,
                    ],
                    [
                        'id' => 5,
                        'question' => 'What is SQL Injection and how is it prevented?',
                        'options' => ['A method to speed up queries', 'A vulnerability where malicious SQL is inserted into input fields; prevented by prepared statements / parameterized queries', 'A tool for backing up tables', 'A database migration command'],
                        'correctAnswer' => 1,
                    ],
                ],
            ],
            'data-analysis' => [
                'roleName' => 'Data Analysis',
                'description' => 'Focuses on querying data, statistical analysis, and generating actionable business insights.',
                'requiredSkills' => ['SQL (Joins, Aggregations, GROUP BY)', 'Python (Pandas, NumPy)', 'Data Cleaning & Preprocessing', 'Statistical concepts (Mean, Median, Standard Deviation)', 'Data Visualization (Charts & Dashboards)'],
                'questions' => [
                    [
                        'id' => 1,
                        'question' => 'In SQL, which clause is used with aggregate functions (like COUNT, AVG) to group results?',
                        'options' => ['ORDER BY', 'GROUP BY', 'SORT BY', 'WHERE ALL'],
                        'correctAnswer' => 1,
                    ],
                    [
                        'id' => 2,
                        'question' => 'In Python, which library is most commonly used for manipulating tabular data in DataFrames?',
                        'options' => ['Pandas', 'Flask', 'Pygame', 'Requests'],
                        'correctAnswer' => 0,
                    ],
                    [
                        'id' => 3,
                        'question' => 'When is the median preferred over the mean as a measure of central tendency?',
                        'options' => ['When the dataset contains extreme outliers or is heavily skewed', 'Only when numbers are negative', 'Never, mean is always better', 'When all values are identical'],
                        'correctAnswer' => 0,
                    ],
                    [
                        'id' => 4,
                        'question' => 'What is the purpose of data normalization or scaling before model evaluation?',
                        'options' => ['To bring features onto a similar scale so no single feature dominates due to large numerical values', 'To delete all null rows', 'To convert text into uppercase', 'To encrypt database passwords'],
                        'correctAnswer' => 0,
                    ],
                    [
                        'id' => 5,
                        'question' => 'What is the best chart type to visualize how a metric changes continuously over time?',
                        'options' => ['Line chart', 'Pie chart', 'Radar chart', 'Venn diagram'],
                        'correctAnswer' => 0,
                    ],
                ],
            ],
        ];

        return Inertia::render('preparation', [
            'roles' => $roleList,
            'practiceTracks' => $practiceQuestions,
        ]);
    }
}
