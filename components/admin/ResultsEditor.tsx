"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Star, Trash2, Trophy } from "lucide-react";
import type { Competition, Highlight, ResultEntry, SeasonResults } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Field, SelectInput, TextArea, TextInput } from "./AdminPrimitives";

export default function ResultsEditor({
  seasonResults,
  highlights,
  onChangeSeasons,
  onChangeHighlights,
}: {
  seasonResults: SeasonResults[];
  highlights: Highlight[];
  onChangeSeasons: (next: SeasonResults[]) => void;
  onChangeHighlights: (next: Highlight[]) => void;
}) {
  const [subTab, setSubTab] = useState<"seasons" | "highlights">("seasons");
  const [seasonIdx, setSeasonIdx] = useState<number>(0);
  const currentSeason = seasonResults[seasonIdx] ?? null;

  const addSeason = () => {
    const nextYear = (seasonResults[0]?.year ?? new Date().getFullYear()) + 1;
    const input = window.prompt("追加する年度（西暦4桁）を入力してください", String(nextYear));
    if (!input) return;
    const year = Number(input.trim());
    if (!Number.isInteger(year) || year < 1924 || year > 2100) {
      window.alert(`正しい西暦を入力してください（例：${new Date().getFullYear()}）`);
      return;
    }
    const next = [{ year, competitions: [] }, ...seasonResults].sort((a, b) => b.year - a.year);
    onChangeSeasons(next);
    setSeasonIdx(next.findIndex((s) => s.year === year));
  };

  const updateSeason = (patch: Partial<SeasonResults>) => {
    onChangeSeasons(seasonResults.map((s, i) => (i === seasonIdx ? { ...s, ...patch } : s)));
  };

  const addCompetition = () => {
    if (!currentSeason) return;
    const comp: Competition = {
      name: "新しい大会名",
      date: "",
      venue: "戸田ボートコース",
      entries: [{ event: "男子シングルスカル", crew: "", result: "", time: "" }],
    };
    updateSeason({ competitions: [comp, ...currentSeason.competitions] });
  };

  const updateComp = (cIdx: number, patch: Partial<Competition>) => {
    if (!currentSeason) return;
    updateSeason({
      competitions: currentSeason.competitions.map((c, i) => (i === cIdx ? { ...c, ...patch } : c)),
    });
  };

  const removeComp = (cIdx: number) => {
    if (!currentSeason) return;
    if (!window.confirm(`「${currentSeason.competitions[cIdx].name}」を削除しますか？`)) return;
    updateSeason({
      competitions: currentSeason.competitions.filter((_, i) => i !== cIdx),
    });
  };

  const addEntry = (cIdx: number) => {
    if (!currentSeason) return;
    const comp = currentSeason.competitions[cIdx];
    const entries = [...(comp.entries ?? []), { event: "", crew: "", result: "", time: "" }];
    updateComp(cIdx, { entries });
  };

  const updateEntry = (cIdx: number, eIdx: number, patch: Partial<ResultEntry>) => {
    if (!currentSeason) return;
    const comp = currentSeason.competitions[cIdx];
    const entries = (comp.entries ?? []).map((e, i) => (i === eIdx ? { ...e, ...patch } : e));
    updateComp(cIdx, { entries });
  };

  const removeEntry = (cIdx: number, eIdx: number) => {
    if (!currentSeason) return;
    const comp = currentSeason.competitions[cIdx];
    updateComp(cIdx, { entries: (comp.entries ?? []).filter((_, i) => i !== eIdx) });
  };

  const addHighlight = () => {
    const fresh: Highlight = {
      year: new Date().getFullYear(),
      competition: "インカレ（全日本大学ローイング選手権大会）",
      event: "男子シングルスカル",
      result: "入賞",
      athlete: "",
      rank: "gold",
    };
    onChangeHighlights([fresh, ...highlights]);
  };

  const moveHighlight = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= highlights.length) return;
    const copy = [...highlights];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChangeHighlights(copy);
  };

  return (
    <div className="space-y-5">
      {/* サブタブ切替 */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab("seasons")}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition",
            subTab === "seasons"
              ? "bg-enji text-white shadow-xs"
              : "border border-black/10 bg-white text-nezumi-dark hover:border-enji hover:text-enji",
          )}
        >
          <Trophy className="h-3.5 w-3.5" aria-hidden />
          年度別の大会結果
        </button>
        <button
          type="button"
          onClick={() => setSubTab("highlights")}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition",
            subTab === "highlights"
              ? "bg-enji text-white shadow-xs"
              : "border border-black/10 bg-white text-nezumi-dark hover:border-enji hover:text-enji",
          )}
        >
          <Star className="h-3.5 w-3.5" aria-hidden />
          主な実績ハイライト（トップページにも表示）
        </button>
      </div>

      {subTab === "seasons" ? (
        <div className="space-y-5">
          {/* 年度タブ */}
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-black/8 bg-white p-3.5">
            {seasonResults.map((s, idx) => (
              <button
                key={s.year}
                type="button"
                onClick={() => setSeasonIdx(idx)}
                className={cn(
                  "cursor-pointer rounded-xl px-4 py-2 font-display text-sm font-semibold transition",
                  idx === seasonIdx
                    ? "bg-enji text-white"
                    : "bg-paper text-nezumi-dark hover:bg-enji-light hover:text-enji",
                )}
              >
                {s.year}年
              </button>
            ))}
            <button
              type="button"
              onClick={addSeason}
              className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-dashed border-enji/40 px-3.5 py-2 text-xs font-bold text-enji hover:bg-enji-light/50"
            >
              <Plus className="h-3.5 w-3.5" />
              新しい年度を追加
            </button>
          </div>

          {currentSeason && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-bold text-ink">
                  {currentSeason.year}年の大会一覧（{currentSeason.competitions.length}大会）
                </h3>
                <button
                  type="button"
                  onClick={addCompetition}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-enji-dark"
                >
                  <Plus className="h-4 w-4" />
                  大会を追加
                </button>
              </div>

              {currentSeason.competitions.map((comp, cIdx) => (
                <div
                  key={cIdx}
                  className="space-y-4 rounded-3xl border border-black/8 bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="grid flex-1 gap-3 sm:grid-cols-12">
                      <div className="sm:col-span-6">
                        <Field label="大会名" required>
                          <TextInput
                            value={comp.name}
                            onChange={(name) => updateComp(cIdx, { name })}
                          />
                        </Field>
                      </div>
                      <div className="sm:col-span-3">
                        <Field label="日程">
                          <TextInput
                            value={comp.date ?? ""}
                            onChange={(date) => updateComp(cIdx, { date: date || undefined })}
                            placeholder="例：8/26〜8/30"
                          />
                        </Field>
                      </div>
                      <div className="sm:col-span-3">
                        <Field label="会場">
                          <TextInput
                            value={comp.venue ?? ""}
                            onChange={(venue) => updateComp(cIdx, { venue: venue || undefined })}
                            placeholder="例：戸田ボートコース"
                          />
                        </Field>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeComp(cIdx)}
                      aria-label="大会を削除"
                      className="mt-5 inline-flex cursor-pointer items-center gap-1 rounded-xl border border-red-200 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      削除
                    </button>
                  </div>

                  {/* 種目結果 */}
                  <div className="space-y-2.5 rounded-2xl bg-paper p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-ink">種目・クルー結果</p>
                        <p className="mt-0.5 text-[11px] text-nezumi">
                          ※「クルー名」に部員のフルネーム（例：渡部泰世／後藤啓佑）を入力すると、部員紹介の個人プロフィールに実績が自動で紐付きます。
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => addEntry(cIdx)}
                        className="shrink-0 cursor-pointer rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-enji ring-1 ring-enji/30 hover:bg-enji hover:text-white"
                      >
                        ＋ 種目を追加
                      </button>
                    </div>

                    {(comp.entries ?? []).map((entry, eIdx) => (
                      <div
                        key={eIdx}
                        className="grid items-center gap-2 rounded-xl bg-white p-2.5 ring-1 ring-black/5 sm:grid-cols-12"
                      >
                        <div className="sm:col-span-3">
                          <TextInput
                            value={entry.event}
                            onChange={(event) => updateEntry(cIdx, eIdx, { event })}
                            placeholder="種目（例：男子ダブルスカル）"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <TextInput
                            value={entry.crew ?? ""}
                            onChange={(crew) => updateEntry(cIdx, eIdx, { crew: crew || undefined })}
                            placeholder="クルー名（例：山田／佐藤）"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <TextInput
                            value={entry.result}
                            onChange={(result) => updateEntry(cIdx, eIdx, { result })}
                            placeholder="結果（例：Final A 1着）"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <TextInput
                            value={entry.time ?? ""}
                            onChange={(time) => updateEntry(cIdx, eIdx, { time: time || undefined })}
                            placeholder="タイム（任意）"
                          />
                        </div>
                        <div className="flex items-center justify-end gap-2 sm:col-span-2">
                          <label className="flex cursor-pointer items-center gap-1 text-[11px] font-bold text-enji">
                            <input
                              type="checkbox"
                              checked={Boolean(entry.highlight)}
                              onChange={(e) =>
                                updateEntry(cIdx, eIdx, { highlight: e.target.checked })
                              }
                              className="accent-[#7A2332]"
                            />
                            強調
                          </label>
                          <button
                            type="button"
                            onClick={() => removeEntry(cIdx, eIdx)}
                            aria-label="種目を削除"
                            className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Field label="補足メモ（任意）">
                    <TextArea
                      rows={2}
                      value={comp.note ?? ""}
                      onChange={(note) => updateComp(cIdx, { note: note || undefined })}
                      placeholder="大会に関するひとことメモ..."
                    />
                  </Field>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-nezumi-dark">
              トップページと戦績ページ上部にメダルカードとして表示される主な実績（上位6件がトップに表示）
            </p>
            <button
              type="button"
              onClick={addHighlight}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-enji px-4 py-2 text-xs font-bold text-white hover:bg-enji-dark"
            >
              <Plus className="h-4 w-4" />
              主な実績を追加
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {highlights.map((h, idx) => (
              <div
                key={idx}
                className="space-y-3 rounded-2xl border border-black/8 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-enji">実績 #{idx + 1}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => moveHighlight(idx, -1)}
                      disabled={idx === 0}
                      aria-label="前へ移動"
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-paper text-nezumi-dark hover:text-enji disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveHighlight(idx, 1)}
                      disabled={idx === highlights.length - 1}
                      aria-label="後へ移動"
                      className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-paper text-nezumi-dark hover:text-enji disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeHighlights(highlights.filter((_, i) => i !== idx))
                      }
                      className="ml-1 inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      削除
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="年度">
                    <TextInput
                      type="number"
                      value={h.year}
                      onChange={(v) =>
                        onChangeHighlights(
                          highlights.map((x, i) => (i === idx ? { ...x, year: Number(v) } : x)),
                        )
                      }
                    />
                  </Field>
                  <Field label="メダル色">
                    <SelectInput
                      value={h.rank}
                      onChange={(rank) =>
                        onChangeHighlights(
                          highlights.map((x, i) =>
                            i === idx ? { ...x, rank: rank as Highlight["rank"] } : x,
                          ),
                        )
                      }
                      options={[
                        { value: "gold", label: "金（優勝）" },
                        { value: "silver", label: "銀（準優勝）" },
                        { value: "bronze", label: "銅（3位）" },
                        { value: "prize", label: "入賞（臙脂）" },
                      ]}
                    />
                  </Field>
                </div>
                <Field label="大会名">
                  <TextInput
                    value={h.competition}
                    onChange={(competition) =>
                      onChangeHighlights(
                        highlights.map((x, i) => (i === idx ? { ...x, competition } : x)),
                      )
                    }
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="種目">
                    <TextInput
                      value={h.event}
                      onChange={(event) =>
                        onChangeHighlights(
                          highlights.map((x, i) => (i === idx ? { ...x, event } : x)),
                        )
                      }
                    />
                  </Field>
                  <Field label="順位・結果">
                    <TextInput
                      value={h.result}
                      onChange={(result) =>
                        onChangeHighlights(
                          highlights.map((x, i) => (i === idx ? { ...x, result } : x)),
                        )
                      }
                    />
                  </Field>
                </div>
                <Field label="選手名（任意）">
                  <TextInput
                    value={h.athlete ?? ""}
                    onChange={(athlete) =>
                      onChangeHighlights(
                        highlights.map((x, i) =>
                          i === idx ? { ...x, athlete: athlete || undefined } : x,
                        ),
                      )
                    }
                  />
                </Field>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
