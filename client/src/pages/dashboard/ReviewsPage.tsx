import { useQuery } from '@tanstack/react-query';
import { FiStar } from 'react-icons/fi';
import api from '../../services/api';
import Spinner from '../../components/ui/Spinner';

export default function ReviewsPage() {
  const { data: reviews, isLoading } = useQuery({
    queryKey: ['my-reviews'],
    queryFn: async () => (await api.get('/reviews/my')).data.data,
  });

  if (isLoading) return <Spinner />;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">My Reviews</h1>
      {!reviews?.length ? (
        <p className="text-gray-500">No reviews yet</p>
      ) : (
        <div className="flex flex-col gap-4">
          {reviews.map((review: { _id: string; product: { name: string; images: string[] }; rating: number; comment: string; isApproved: boolean }) => (
            <div key={review._id} className="sv-card flex gap-4">
              <img src={review.product.images[0]} alt="" className="w-16 h-16 rounded-lg object-cover" />
              <div>
                <p className="font-medium">{review.product.name}</p>
                <div className="flex gap-0.5 my-1">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <FiStar key={i} size={14} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-sm text-gray-600">{review.comment}</p>
                <span className={`text-xs mt-1 inline-block ${review.isApproved ? 'text-green-600' : 'text-yellow-600'}`}>
                  {review.isApproved ? 'Approved' : 'Pending approval'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
