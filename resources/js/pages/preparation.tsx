import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

// Types for the preparation data passed from PreparationController
interface Question {
    id: number;
    question: string;
    options: string[];
    correctAnswer: number;
}

interface PracticeTrack {
    roleName: string;
    description: string;
    requiredSkills: string[];
    questions: Question[];
}

interface RoleItem {
    id: number;
    name: string;
    slug: string;
}

interface Props {
    roles: RoleItem[];
    practiceTracks: Record<string, PracticeTrack>;
}

export default function Preparation({ practiceTracks }: Props) {
    // Current selected role family (frontend, backend, or data-analysis)
    const [selectedRole, setSelectedRole] = useState<
        'frontend' | 'backend' | 'data-analysis'
    >('frontend');

    // Store user's selected option index for each question { questionId: optionIndex }
    const [userAnswers, setUserAnswers] = useState<Record<number, number>>({});

    // Whether the test results have been submitted and shown
    const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

    // Get current track data based on selection
    const currentTrack =
        practiceTracks[selectedRole] || practiceTracks.frontend;

    // Handle selecting an answer
    function handleSelectOption(questionId: number, optionIndex: number) {
        if (isSubmitted) return; // Prevent changing after submission
        setUserAnswers((prev) => ({
            ...prev,
            [questionId]: optionIndex,
        }));
    }

    // Calculate score when user submits
    function handleSubmitTest() {
        setIsSubmitted(true);
    }

    // Reset test so candidate can try again
    function handleResetTest() {
        setUserAnswers({});
        setIsSubmitted(false);
    }

    // Count how many questions were answered correctly
    const totalQuestions = currentTrack.questions.length;
    const correctCount = currentTrack.questions.filter(
        (q) => userAnswers[q.id] === q.correctAnswer,
    ).length;

    return (
        <>
            <Head title="Career Preparation - Aptivra" />

            <div>
                {/* Header */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-xl font-bold text-gray-900">
                            Career Preparation &amp; Practice
                        </h1>
                        <p className="text-sm text-gray-600">
                            Study target skills and practice technical MCQs.
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="text-sm font-medium text-gray-900 underline hover:text-gray-700"
                    >
                        &larr; Back to Dashboard
                    </Link>
                </div>

                {/* Role Selection Buttons */}
                <div className="mt-5 flex flex-wrap gap-2">
                    {(['frontend', 'backend', 'data-analysis'] as const).map(
                        (roleKey) => {
                            const track = practiceTracks[roleKey];
                            const isSelected = selectedRole === roleKey;
                            return (
                                <button
                                    key={roleKey}
                                    type="button"
                                    onClick={() => {
                                        setSelectedRole(roleKey);
                                        setUserAnswers({});
                                        setIsSubmitted(false);
                                    }}
                                    className={`px-3.5 py-1.5 text-sm ${
                                        isSelected
                                            ? 'bg-gray-800 text-white'
                                            : 'border border-gray-400 bg-white text-gray-900 hover:bg-gray-100'
                                    }`}
                                >
                                    {track?.roleName || roleKey}
                                </button>
                            );
                        },
                    )}
                </div>

                <hr className="my-5 border-gray-300" />

                {/* Role Overview & Essential Skills */}
                <div>
                    <h2 className="text-base font-bold text-gray-900">
                        {currentTrack.roleName} &mdash; Essential Skills
                    </h2>
                    <p className="mt-1 text-sm text-gray-700">
                        {currentTrack.description}
                    </p>

                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-800">
                        {currentTrack.requiredSkills.map((skill, index) => (
                            <li key={index}>{skill}</li>
                        ))}
                    </ul>
                </div>

                <hr className="my-6 border-gray-300" />

                {/* Practice MCQs Section */}
                <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Knowledge Check ({totalQuestions} Questions)
                            </h2>
                            <p className="text-xs text-gray-600">
                                Practice results are private to you.
                            </p>
                        </div>

                        {isSubmitted && (
                            <p className="text-sm font-bold text-gray-900">
                                Score: {correctCount} / {totalQuestions} (
                                {Math.round(
                                    (correctCount / totalQuestions) * 100,
                                )}
                                %)
                            </p>
                        )}
                    </div>

                    {/* Stacked Numbered Questions */}
                    <div className="mt-5 space-y-5">
                        {currentTrack.questions.map((q, qIndex) => {
                            const isCorrect =
                                userAnswers[q.id] === q.correctAnswer;

                            return (
                                <div key={q.id} className="space-y-2">
                                    <p className="text-sm font-medium text-gray-900">
                                        {qIndex + 1}. {q.question}
                                        {isSubmitted && (
                                            <span
                                                className={`ml-2 text-xs font-semibold ${
                                                    isCorrect
                                                        ? 'text-gray-900'
                                                        : 'text-red-700'
                                                }`}
                                            >
                                                [
                                                {isCorrect
                                                    ? 'Correct'
                                                    : 'Incorrect'}
                                                ]
                                            </span>
                                        )}
                                    </p>

                                    <div className="space-y-1 pl-4">
                                        {q.options.map((option, optIndex) => {
                                            const isSelected =
                                                userAnswers[q.id] === optIndex;
                                            const isThisCorrect =
                                                q.correctAnswer === optIndex;

                                            let labelStyle = 'text-gray-800';
                                            if (isSubmitted) {
                                                if (isThisCorrect) {
                                                    labelStyle =
                                                        'font-semibold text-gray-900';
                                                } else if (
                                                    isSelected &&
                                                    !isCorrect
                                                ) {
                                                    labelStyle = 'text-red-700';
                                                }
                                            }

                                            return (
                                                <label
                                                    key={optIndex}
                                                    className={`flex cursor-pointer items-center gap-2 text-sm ${labelStyle}`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name={`question-${q.id}`}
                                                        checked={isSelected}
                                                        disabled={isSubmitted}
                                                        onChange={() =>
                                                            handleSelectOption(
                                                                q.id,
                                                                optIndex,
                                                            )
                                                        }
                                                        className="text-gray-800 focus:ring-gray-800"
                                                    />
                                                    <span>{option}</span>
                                                </label>
                                            );
                                        })}
                                    </div>

                                    {isSubmitted && !isCorrect && (
                                        <p className="pl-4 text-xs text-red-700">
                                            Correct answer:{' '}
                                            <strong>
                                                {q.options[q.correctAnswer]}
                                            </strong>
                                        </p>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-6">
                        {isSubmitted ? (
                            <button
                                type="button"
                                onClick={handleResetTest}
                                className="border border-gray-400 bg-white px-3.5 py-1.5 text-sm text-gray-900 hover:bg-gray-100"
                            >
                                Try Again
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSubmitTest}
                                disabled={Object.keys(userAnswers).length === 0}
                                className="bg-gray-800 px-3.5 py-1.5 text-sm text-white hover:bg-gray-700 disabled:opacity-50"
                            >
                                Submit Practice Test
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

Preparation.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/dashboard' },
        { title: 'Career Preparation', href: '/preparation' },
    ],
};
