import { reviewClaimAction } from "@/app/actions/claims";

export function ReviewClaimButtons({ claimId }: { claimId: number }) {
  return (
    <div className="row">
      <form action={reviewClaimAction}>
        <input type="hidden" name="claimId" value={claimId} />
        <button type="submit" name="decision" value="approve" className="btn sm">
          通过
        </button>
      </form>
      <form action={reviewClaimAction}>
        <input type="hidden" name="claimId" value={claimId} />
        <button type="submit" name="decision" value="reject" className="btn secondary sm">
          拒绝
        </button>
      </form>
    </div>
  );
}
