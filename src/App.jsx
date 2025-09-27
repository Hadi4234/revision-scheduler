import React, { useState, useCallback, useMemo } from 'react';
import { Calendar, Brain, PlusCircle, ExternalLink } from 'lucide-react';

// Define the fixed cumulative intervals (Day 0 + X days)
const REVIEW_INTERVALS = [
    { label: 'R1 (Day 1)', days: 1, relativeDays: 1 },
    { label: 'R2 (Day 4)', days: 4, relativeDays: 3 },
    { label: 'R3 (Day 11)', days: 11, relativeDays: 7 },
    { label: 'R4 (Day 32)', days: 32, relativeDays: 21 },
];

// Helper function to add days to a date string (YYYY-MM-DD)
const addDaysToDate = (dateStr, days) => {
    const date = new Date(dateStr + 'T00:00:00'); // Use T00:00:00 to avoid timezone issues
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
};

// Helper function to format date for display
const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// Helper function to generate Google Calendar URL
const generateGoogleCalendarUrl = (topicName, reviewLabel, reviewDate) => {
    // Google Calendar date format is YYYYMMDD for all-day events
    const gCalDate = reviewDate.replace(/-/g, '');
    
    // Event details
    const text = encodeURIComponent(`REVIVE: ${topicName} - ${reviewLabel}`);
    const details = encodeURIComponent(`This is your scheduled spaced repetition review for the 1-3-7-21 method. Review ${reviewLabel} is 32 days after your initial study date.`);
    
    // The dates format is [START_DATE]/[END_DATE]. For all-day events, the end date is the day *after* the event.
    // We add one day to the reviewDate to get the correct end date for an all-day event.
    const endDate = addDaysToDate(reviewDate, 1).replace(/-/g, '');

    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${gCalDate}/${endDate}&details=${details}`;
};

const TopicCard = ({ topic }) => {
    return (
        <div className="bg-white p-6 rounded-xl shadow-lg border-t-4 border-emerald-500 transition hover:shadow-xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-2 flex items-center">
                <Brain className="w-6 h-6 mr-3 text-emerald-500" />
                {topic.name}
            </h3>
            <p className="text-sm text-gray-500 mb-4">Initial Study Date: {formatDate(topic.startDate)}</p>

            <div className="space-y-4">
                {topic.reviews.map((review) => (
                    <div 
                        key={review.label} 
                        className={`p-3 rounded-lg flex items-center justify-between transition-colors ${
                            new Date(review.date) < new Date() 
                                ? 'bg-red-50 text-red-700' 
                                : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                        }`}
                    >
                        <div>
                            <span className="font-semibold">{review.label}:</span>
                            <span className="ml-2 font-mono">{formatDate(review.date)}</span>
                            {new Date(review.date) < new Date() && (
                                <span className="ml-3 text-red-500 text-xs font-medium">(PAST DUE)</span>
                            )}
                        </div>
                        <a 
                            href={generateGoogleCalendarUrl(topic.name, review.label, review.date)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center text-sm font-medium bg-blue-500 text-white px-3 py-1.5 rounded-full hover:bg-blue-600 transition shadow-md"
                        >
                            <Calendar className="w-4 h-4 mr-1" />
                            Add to Cal
                        </a>
                    </div>
                ))}
            </div>
        </div>
    );
};

const TopicForm = ({ onAddTopic }) => {
    const today = new Date().toISOString().split('T')[0];
    const [name, setName] = useState('');
    const [startDate, setStartDate] = useState(today);
    const [error, setError] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        
        if (!name.trim() || !startDate) {
            setError('Please enter a topic name and a valid start date.');
            return;
        }

        const newTopic = {
            id: crypto.randomUUID(),
            name,
            startDate,
            reviews: REVIEW_INTERVALS.map(interval => ({
                label: interval.label,
                date: addDaysToDate(startDate, interval.days),
                daysAfterStart: interval.days,
                daysAfterPrevious: interval.relativeDays,
            }))
        };

        onAddTopic(newTopic);
        setName('');
        setStartDate(today);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-lg mb-8 border-t-4 border-indigo-500">
            <h2 className="text-xl font-semibold mb-4 text-gray-700 flex items-center">
                <PlusCircle className="w-5 h-5 mr-2 text-indigo-500" />
                Schedule New Study Topic
            </h2>
            <div className="space-y-4">
                <div>
                    <label htmlFor="topicName" className="block text-sm font-medium text-gray-700 mb-1">Topic Name:</label>
                    <input
                        type="text"
                        id="topicName"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Mathematics or History"
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">Initial Study Date (Day 0):</label>
                    <input
                        type="date"
                        id="startDate"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        max={today}
                        required
                    />
                </div>
            </div>
            
            {error && <p className="text-red-500 text-sm mt-3">{error}</p>}

            <button
                type="submit"
                className="w-full mt-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition duration-200 shadow-md flex items-center justify-center"
            >
                Schedule Reviews
            </button>
        </form>
    );
};

const App = () => {
    const [topics, setTopics] = useState([]);

    const handleAddTopic = useCallback((newTopic) => {
        setTopics(prev => [newTopic, ...prev]);
    }, []);

    const sortedTopics = useMemo(() => {
        // Sort by the earliest upcoming review date, or by creation date if all are past due.
        return [...topics].sort((a, b) => {
            const getNextReviewDate = (topic) => {
                const now = new Date();
                const nextReview = topic.reviews.find(r => new Date(r.date) >= now);
                return nextReview ? new Date(nextReview.date).getTime() : Infinity; // Send 'mastered' topics to the end
            };

            const dateA = getNextReviewDate(a);
            const dateB = getNextReviewDate(b);

            return dateA - dateB;
        });
    }, [topics]);

    return (
        <div className="min-h-screen bg-gray-100 p-4 sm:p-8">
            <header className="text-center mb-8">
                <h1 className="text-4xl font-extrabold text-gray-900 flex items-center justify-center mb-2">
                    <ExternalLink className="w-8 h-8 mr-3 text-emerald-600 rotate-45" />
                    Revision Scheduler
                </h1>
                <p className="text-lg text-gray-600 font-medium">1-3-7-21 Spaced Repetition Tracker</p>
                <div className="mt-4 p-3 bg-indigo-100 rounded-lg shadow-inner text-indigo-800 text-sm font-medium inline-block">
                    Revision Schedule: Day 1, Day 4 (1+3), Day 11 (4+7), Day 32 (11+21) from the initial study date.
                </div>
            </header>

            <div className="max-w-3xl mx-auto">
                <TopicForm onAddTopic={handleAddTopic} />
                
                <h2 className="text-2xl font-bold text-gray-800 mb-4 border-b pb-2">
                    Scheduled Topics ({topics.length})
                </h2>

                <div className="space-y-6">
                    {sortedTopics.length > 0 ? (
                        sortedTopics.map(topic => <TopicCard key={topic.id} topic={topic} />)
                    ) : (
                        <div className="p-6 text-center text-gray-500 bg-white rounded-xl shadow-inner">
                            Your revision schedule is clear. Add a topic above to begin!
                        </div>
                    )}
                </div>
            </div>

            <footer className="text-center mt-12 text-gray-500 text-sm">
                <p>Click "Add to Cal" to create an all-day event in Google Calendar.</p>
            </footer>
        </div>
    );
};

export default App;
