import { useState } from 'react';
import { Send } from 'lucide-react';
import { Avatar, Button, Textarea, EmptyState } from '@components/common';
import { useAuth } from '@contexts/AuthContext';
import { getRelativeTime } from '@utils/date';
import { getUserById } from '@services/user.service';

const TaskComments = ({ comments = [], onAddComment }) => {
  const { user } = useAuth();
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmitting(true);
    try {
      await onAddComment({
        content: newComment,
        userId: user.id,
        userName: user.name,
      });
      setNewComment('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Comment Form */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-3">
          <Avatar name={user?.name} size="sm" />
          <div className="flex-1">
            <Textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              containerClassName="mb-0"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!newComment.trim() || isSubmitting}
            loading={isSubmitting}
            leftIcon={<Send className="w-4 h-4" />}
          >
            Post Comment
          </Button>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <EmptyState
            title="No comments yet"
            description="Be the first to comment on this task"
            className="py-8"
          />
        ) : (
          comments.map((comment) => {
            const commentUser = getUserById(comment.userId);
            return (
              <div key={comment.id} className="flex gap-3">
                <Avatar name={commentUser?.name || comment.userName} size="sm" />
                <div className="flex-1">
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm text-gray-900 dark:text-white">
                        {commentUser?.name || comment.userName}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {getRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {comment.content}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default TaskComments;