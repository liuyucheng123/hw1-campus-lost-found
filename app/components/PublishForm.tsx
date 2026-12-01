"use client";

import { useActionState } from "react";
import { createItemAction } from "@/app/actions/items";
import { EMPTY_FORM_STATE } from "@/lib/form-state";
import type { Category } from "@prisma/client";

export function PublishForm({ categories }: { categories: Category[] }) {
  const [state, formAction, pending] = useActionState(createItemAction, EMPTY_FORM_STATE);

  return (
    <form action={formAction} className="form">
      {state.formError && <p className="alert">{state.formError}</p>}

      <div className="form-grid">
        <div className="field full">
          <label htmlFor="title">标题</label>
          <input
            id="title"
            name="title"
            className="input"
            required
            minLength={4}
            maxLength={60}
            placeholder="例如：图书馆三楼拾到黑色雨伞"
            aria-invalid={Boolean(state.fieldErrors?.title)}
          />
          {state.fieldErrors?.title?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>

        <div className="field">
          <label htmlFor="categoryId">分类</label>
          <select
            id="categoryId"
            name="categoryId"
            className="select"
            required
            defaultValue=""
            aria-invalid={Boolean(state.fieldErrors?.categoryId)}
          >
            <option value="" disabled>
              请选择分类
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {state.fieldErrors?.categoryId?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>

        <div className="field">
          <label htmlFor="location">地点</label>
          <input
            id="location"
            name="location"
            className="input"
            required
            maxLength={40}
            placeholder="例如：东区图书馆三楼自习区"
            aria-invalid={Boolean(state.fieldErrors?.location)}
          />
          {state.fieldErrors?.location?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>

        <div className="field">
          <label htmlFor="happenedAt">日期</label>
          <input
            id="happenedAt"
            name="happenedAt"
            type="date"
            className="input"
            required
            aria-invalid={Boolean(state.fieldErrors?.happenedAt)}
          />
          {state.fieldErrors?.happenedAt?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>

        <div className="field">
          <label htmlFor="contact">联系方式</label>
          <input
            id="contact"
            name="contact"
            className="input"
            required
            maxLength={40}
            placeholder="手机号、邮箱或微信号"
            aria-invalid={Boolean(state.fieldErrors?.contact)}
          />
          {state.fieldErrors?.contact?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>

        <div className="field full">
          <label htmlFor="description">详细描述</label>
          <textarea
            id="description"
            name="description"
            className="textarea"
            required
            minLength={10}
            maxLength={600}
            placeholder="写清物品外观、颜色、品牌、内部物品等特征，以及你希望失主如何核对"
            aria-invalid={Boolean(state.fieldErrors?.description)}
          />
          {state.fieldErrors?.description?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
        </div>

        <div className="field full">
          <label htmlFor="imageUrl">图片地址（可选）</label>
          <input
            id="imageUrl"
            name="imageUrl"
            type="url"
            className="input"
            placeholder="https://example.com/photo.jpg"
            aria-invalid={Boolean(state.fieldErrors?.imageUrl)}
          />
          {state.fieldErrors?.imageUrl?.map((message) => (
            <span key={message} className="error-text">
              {message}
            </span>
          ))}
          <span className="hint">本作业不提供文件上传，可粘贴图床或网盘直链。</span>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn" disabled={pending}>
          {pending ? "发布中…" : "发布信息"}
        </button>
        <span className="muted small">发布后会出现在“全部信息”列表，可随时关闭。</span>
      </div>
    </form>
  );
}
