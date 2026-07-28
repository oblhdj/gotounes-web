import { deleteReviewAction } from "../actions";
import { formatDate, preview } from "../helpers";
import type { ReviewRow } from "../types";
import { Pagination } from "./Pagination";

export function ReviewsTab({
  reviews,
  destinationMap,
  reviewerMap,
  page,
  count,
  totalPages,
}: {
  reviews: ReviewRow[];
  destinationMap: Map<string, string>;
  reviewerMap: Map<string, string>;
  page: number;
  count: number;
  totalPages: number;
}) {
  return (
    <section className="space-y-4 rounded-3xl border border-black/10 bg-white/95 p-5 shadow-sm">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold text-[#17323a]">Reviews</h2>
          <p className="text-sm text-zinc-600">All reviews ordered by newest first.</p>
        </div>
        <p className="text-sm text-zinc-600">Page {page} of {totalPages}</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-black/10">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-600">
            <tr>
              <th className="px-4 py-3">Destination</th>
              <th className="px-4 py-3">Reviewer</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Body</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {reviews.length ? reviews.map((review) => (
              <tr key={review.id} className="align-top">
                <td className="px-4 py-3 font-medium text-[#17323a]">{destinationMap.get(review.destination_id) ?? review.destination_id}</td>
                <td className="px-4 py-3 text-zinc-700">{reviewerMap.get(review.user_id) ?? review.user_id}</td>
                <td className="px-4 py-3 text-zinc-700">{review.rating}/5</td>
                <td className="px-4 py-3 text-zinc-700">{preview(review.body, 96)}</td>
                <td className="px-4 py-3 text-zinc-600">{formatDate(review.created_at)}</td>
                <td className="px-4 py-3">
                  <form action={deleteReviewAction}>
                    <input type="hidden" name="id" value={review.id} />
                    <button className="rounded-full bg-rose-100 px-3 py-1.5 font-medium text-rose-800 hover:bg-rose-200" type="submit">
                      Delete
                    </button>
                  </form>
                </td>
              </tr>
            )) : (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan={6}>No reviews found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pagination tab="reviews" page={page} count={count} totalPages={totalPages} />
    </section>
  );
}
