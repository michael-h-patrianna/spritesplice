import React from 'react';

interface MessageToastProps {
  error: string;
  success: string;
}

const MessageToast: React.FC<MessageToastProps> = ({ error, success }) => {
  if (!error && !success) return null;

  return (
    <>
      {error && (
        <div className="mb-4 p-4 bg-red-900 border border-red-700 rounded-lg">
          <p className="text-red-200">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-900 border border-green-700 rounded-lg">
          <p className="text-green-200">{success}</p>
        </div>
      )}
    </>
  );
};

export default MessageToast; 