import React, { useEffect, useState } from 'react';

const Message = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch messages from your backend API
    // Adjust URL as necessary
    fetch('http://localhost:5000/api/contact')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch messages');
        return res.json();
      })
      .then(data => {
        setMessages(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center p-4">Loading messages...</div>;
  if (error) return <div className="text-center p-4 text-red-600">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 h-[80vh] overflow-y-auto bg-gray-50 dark:bg-gray-900 rounded-lg shadow-lg">
      <h1 className="text-4xl font-bold mb-8 text-gray-800 dark:text-white text-center">Contact Messages</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {messages.length === 0 && (
          <p className="col-span-full text-center text-gray-600 dark:text-gray-400">No messages found.</p>
        )}
        {messages.map(({ _id, name, email, subject, message }, index) => (
          <div
            key={_id || index}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md hover:shadow-xl transition-transform transform hover:-translate-y-1"
            style={{ fontFamily: "'Montserrat', sans-serif" }} // Canva uses clean fonts like Montserrat
          >
            <h2 className="text-lg font-semibold text-blue-600 dark:text-blue-400 mb-2">{subject}</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">{message}</p>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              <p><strong>Name:</strong> {name}</p>
              <p><strong>Email:</strong> {email}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Message;
