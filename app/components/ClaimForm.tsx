"use client";

import { useActionState } from "react";
import { createClaimAction } from "@/app/actions/claims";
import { EMPTY_FORM_STATE } from "@/lib/form-state";

export function ClaimForm({ itemId }: { itemId: number }) {
  const [state, formAction, pending] = useActionState(createClaimAction, EMPTY_FORM_STATE);

  if (state.ok) {
    return (
      <p className="alert ok">
        {state.formError ?? "认领申请已提交"}
        {" "}
        <a href="/me">去“我的”查看进度</a>
      </p>
    );
  }

  return (
    <form action={formAction} className="form">
      <input type="hidden" name="itemId" value={itemId} />
      {state.formError && <p className="alert">{state.formError}</p>}
      <div className="field">
        <label htmlFor="claim-message">认领说明</label>
        <textarea
          id="claim-message"
          name="message"
          className="textarea"
          required
          minLength={5}
          maxLength={200}
          placeholder="描述只有失主才知道的细节，例如外壳划痕、挂件、屏幕贴膜等"
          aria-invalid={Boolean(state.fieldErrors?.message)}
        />
        {state.fieldErrors?.message?.map((message) => (
          <span key={message} className="error-text">
            {message}
          </span>
        ))}
        <span className="hint">发布者会看到这段说明，并据此决定是否通过。</span>
      </div>
      <div className="form-actions">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "提交中…" : "提交认领申请"}
        </button>
      </div>
    </form>
  );
}
