import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';

export default function AdminReviews() {
  const queryClient = useQueryClient();
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['admin-reviews'],
    queryFn: async () => (await api.get('/reviews', { params: { approved: 'false' } })).data.data,
  });

  const approve = async (id: string) => {
    await api.put(`/reviews/${id}/approve`);
    toast.success('Review approved');
    queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
  };

  const remove = async (id: string) => {
    await api.delete(`/reviews/${id}`);
    toast.success('Review deleted');
    queryClient.invalidateQueries({ queryKey: ['admin-reviews'] });
  };

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Review Management</h1>
      <div className="flex flex-col gap-4">
        {reviews?.map((review: {
          _id: string; user: { name: string }; product: { name: string };
          rating: number; comment: string; isApproved: boolean;
        }) => (
          <div key={review._id} className="sv-card">
            <div className="flex justify-between items-start mb-2">
              <div>
                <p className="font-medium">{review.product?.name}</p>
                <p className="text-sm text-gray-500">by {review.user?.name}</p>
              </div>
              <Badge variant={review.isApproved ? 'success' : 'warning'}>
                {review.isApproved ? 'Approved' : 'Pending'}
              </Badge>
            </div>
            <div className="flex gap-0.5 mb-2">
              {Array.from({ length: review.rating }).map((_, i) => (
                <FiStar key={i} size={14} className="text-yellow-400 fill-yellow-400" />
              ))}
            </div>
            <p className="text-sm text-gray-600 mb-3">{review.comment}</p>
            <div className="flex gap-2">
              {!review.isApproved && (
                <button onClick={() => approve(review._id)} className="text-sm text-primary hover:underline">Approve</button>
              )}
              <button onClick={() => remove(review._id)} className="text-sm text-red-500 hover:underline">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
