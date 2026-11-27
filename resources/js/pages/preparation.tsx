import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, BookOpen, CheckCircle, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/layouts/app-layout';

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
        <AppLayout
            breadcrumbs={[
                { title: 'Dashboard', href: '/dashboard' },
                { title: 'Career Preparation', href: '/preparation' },
            ]}
        >
            <Head title="Career Preparation - Aptivra" />

            <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
                {/* Header Section */}
                <div className="flex flex-col gap-2 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Career Preparation & Practice
                        </h1>
                        <p className="text-sm text-gray-600">
                            Study target skills and practice technical MCQs
                            independently without needing to apply for a job.
                        </p>
                    </div>
                    <Link
                        href="/dashboard"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-800"
                    >
                        <ArrowLeft className="size-4" /> Back to Dashboard
                    </Link>
                </div>

                {/* Role Selection Tabs (Frontend, Backend, Data Analysis) */}
                <div>
                    <label className="mb-2 block text-sm font-semibold text-gray-700">
                        Select Role Family to Study:
                    </label>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {(
                            ['frontend', 'backend', 'data-analysis'] as const
                        ).map((roleKey) => {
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
                                    className={`rounded-lg border p-4 text-left transition-all ${
                                        isSelected
                                            ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-sm'
                                            : 'border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    <div className="font-semibold">
                                        {track?.roleName || roleKey}
                                    </div>
                                    <div className="mt-1 line-clamp-2 text-xs text-gray-600">
                                        {track?.description}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Role Overview & Required Skills Box */}
                <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-xs">
                    <div className="flex items-center gap-2 border-b border-gray-100 pb-3">
                        <BookOpen className="size-5 text-blue-600" />
                        <h2 className="text-lg font-bold text-gray-900">
                            {currentTrack.roleName} - Essential Skills
                        </h2>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">
                        {currentTrack.description}
                    </p>

                    <div className="mt-4">
                        <h3 className="text-xs font-semibold tracking-wider text-gray-500 uppercase">
                            Key Skills Evaluated for this Role:
                        </h3>
                        <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {currentTrack.requiredSkills.map((skill, index) => (
                                <li
                                    key={index}
                                    className="flex items-center gap-2 text-sm text-gray-700"
                                >
                                    <CheckCircle className="size-4 shrink-0 text-blue-600" />
                                    <span>{skill}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Practice MCQs Section */}
                <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-xs">
                    <div className="flex flex-col gap-2 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Knowledge Check (5 Questions)
                            </h2>
                            <p className="text-xs text-gray-500">
                                Test your understanding of core concepts.
                                Results are private to you.
                            </p>
                        </div>

                        {/* Test score badge when submitted */}
                        {isSubmitted && (
                            <div className="flex items-center gap-2 rounded-md bg-blue-100 px-3 py-1.5 text-sm font-semibold text-blue-800">
                                <span>
                                    Score: {correctCount} / {totalQuestions}
                                </span>
                                <span className="text-xs font-normal">
                                    (
                                    {Math.round(
                                        (correctCount / totalQuestions) * 100,
                                    )}
                                    %)
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Question List */}
                    <div className="mt-6 space-y-6">
                        {currentTrack.questions.map((q, qIndex) => {
                            const isCorrect =
                                userAnswers[q.id] === q.correctAnswer;

                            return (
                                <div
                                    key={q.id}
                                    className={`rounded-lg border p-4 ${
                                        isSubmitted
                                            ? isCorrect
                                                ? 'border-green-300 bg-green-50/50'
                                                : 'border-red-300 bg-red-50/50'
                                            : 'border-gray-200 bg-gray-50/30'
                                    }`}
                                >
                                    <div className="flex items-start gap-2">
                                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                                            {qIndex + 1}
                                        </span>
                                        <p className="font-medium text-gray-900">
                                            {q.question}
                                        </p>
                                    </div>

                                    {/* Options */}
                                    <div className="mt-3 space-y-2 pl-8">
                                        {q.options.map((option, optIndex) => {
                                            const isSelected =
                                                userAnswers[q.id] === optIndex;
                                            const isThisCorrect =
                                                q.correctAnswer === optIndex;

                                            let optionClass =
                                                'border-gray-200 bg-white text-gray-800 hover:bg-gray-50';
                                            if (isSubmitted) {
                                                if (isThisCorrect) {
                                                    optionClass =
                                                        'border-green-500 bg-green-100 text-green-900 font-semibold';
                                                } else if (
                                                    isSelected &&
                                                    !isCorrect
                                                ) {
                                                    optionClass =
                                                        'border-red-500 bg-red-100 text-red-900';
                                                }
                                            } else if (isSelected) {
                                                optionClass =
                                                    'border-blue-600 bg-blue-50 text-blue-900 font-semibold';
                                            }

                                            return (
                                                <label
                                                    key={optIndex}
                                                    className={`flex cursor-pointer items-center gap-3 rounded-md border p-2.5 text-sm transition-colors ${optionClass}`}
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
                                                        className="text-blue-600 focus:ring-blue-500"
                                                    />
                                                    <span>{option}</span>
                                                </label>
                                            );
                                        })}
                                    </div>

                                    {/* Viva feedback explanation after submit */}
                                    {isSubmitted && !isCorrect && (
                                        <div className="mt-3 pl-8 text-xs text-red-700">
                                            Correct answer:{' '}
                                            <strong>
                                                {q.options[q.correctAnswer]}
                                            </strong>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Actions: Submit or Reset */}
                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-gray-100 pt-4">
                        {isSubmitted ? (
                            <button
                                type="button"
                                onClick={handleResetTest}
                                className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                            >
                                <RefreshCw className="size-4" /> Try Again
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={handleSubmitTest}
                                disabled={Object.keys(userAnswers).length === 0}
                                className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-blue-700 disabled:opacity-50"
                            >
                                Submit Practice Test
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
