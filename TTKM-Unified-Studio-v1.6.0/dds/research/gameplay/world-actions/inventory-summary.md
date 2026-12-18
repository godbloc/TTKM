# Kết quả kiểm kê Character Action — phạm vi có bằng chứng

**Chưa đủ dữ liệu để xác định tổng số World Action toàn dự án.** Trong v1.6.0 chưa tìm thấy Character Action Registry có schema, quyền actor, runtime preconditions và action execution lifecycle. Số mã dưới đây đếm trực tiếp từ nguồn; không lấy số mã làm số Action chuẩn hóa.

| Nhóm | Mã Lab selectable có handler | Mã/nhãn/op khác | Tổng ref đã phân loại | World Action canonical xác nhận |
|---|---:|---:|---:|---:|
| 01 SURVIVAL | 3 | 2 | 5 | 0* |
| 02 MOVEMENT | 0 | 5 | 5 | 0* |
| 03 COGNITIVE | 10 | 1 | 11 | 0* |
| 04 SOCIAL | 4 | 0 | 4 | 0* |
| 05 RELATIONSHIP | 1 | 8 | 9 | 0* |
| 06 ECONOMIC | 9 | 10 | 19 | 0* |
| 07 PRODUCTION | 1 | 5 | 6 | 0* |
| 08 CULTIVATION | 2 | 2 | 4 | 0* |
| 09 COMBAT | 4 | 9 | 13 | 0* |
| 10 CHAN_VONG | 1 | 0 | 1 | 0* |
| 11 REPUTATION | 3 | 0 | 3 | 0* |
| 12 LIFECYCLE | 0 | 3 | 3 | 0* |
| Toàn phạm vi kiểm kê | 38 | 45 | 83 | 0* |

* 0 là số Action canonical **tìm thấy và xác nhận trong phạm vi artifact**; không khẳng định dự án không có Action ngoài các nguồn được kiểm. Lab selectors gồm 24 dialogue, 10 equipment/step (6 equipment, 4 bước actor), 4 economy. Các mã chưa deduplicate ngữ nghĩa.

## Phân loại khác
| Loại | Số ref | Ý nghĩa |
|---|---:|---|
| LAB_SELECTABLE | 38 | Lựa chọn Lab có handler, không World action live |
| DOMAIN_OP | 8 | Nghiệp vụ kho legacy, chưa actor-authorized World |
| MIXED_EFFECT | 8 | Selector SDK pha nhiều hành vi/tâm tính, loại khỏi đếm |
| LAB_CONTROL | 9 | Công cụ điều khiển Lab, loại khỏi Action |
| INTERACTION_LABEL | 8 | Nhãn tương tác/tính ảnh hưởng, loại |
| DOMAIN_VARIANT | 3 | Kiểu giao dịch legacy, không Action ID chung |
| ADMIN_OR_SYSTEM | 5 | Thao tác quản trị/nguồn hệ thống, loại |
| EVENT_STIMULUS | 1 | Kích thích mô phỏng/hệ quả, loại |
| OUTCOME_EFFECT | 2 | Selector kết quả/ảnh hưởng, loại |
| SYSTEM_ENTRY | 1 | Ingress/genesis hệ thống, loại |

## Research WS-01..22: phân biệt actor action và system operation
Không cộng tên ở mục 09 vào số Action hiện có. Bảng chép tên khai báo để kiểm tra các lẫn lộn cần sửa. Các actor candidates bên dưới mới ở mức đề xuất, chưa cấp ID cuối.

| WS | Mục 09 (nguồn nghiên cứu) | Ghi chú chuẩn hóa |
|---|---|---|
| WS-01 | DeclareDefinition, InstantiateAuthorized, LinkTyped, Relocate, Retire; tạo entity chỉ qua quyền/law tương ứng (birth, production, deployment, spawn rule). | Các thao tác ontology/relocation writer không phải hành động actor; travel actor phải qua action registry. |
| WS-02 | ReadSnapshot, SubmitCommand, Reserve, ApplyCheckedDelta, AppendEvent, Checkpoint, Replay, Quarantine; chỉ store writer có quyền ghi. | Tất cả persistence, checkpoint, transaction là engine operations. |
| WS-03 | AdvanceTick, Schedule, Reschedule, CancelSchedule, Pause/Resume; admin đổi tốc độ wall không đổi timestamp lịch sử. | Tick/schedule và pause admin/system. |
| WS-04 | CreateCharacter, AssignOrigin, RegisterBirth, AssignRole, PlaceAtLocation; không join lại một request thành người mới. | Genesis/assign/spawn là system/ingress; nhân vật chưa tồn tại không thể tự CreateCharacter. |
| WS-05 | ProposeStudy, Practice, Rest, AttemptKoan, RecordExperience, ApplyValidatedSDKState, ReviseTraitByRule. | ProposeStudy/Practice/Rest/AttemptKoan subject candidates; RecordExperience and apply/trait system. |
| WS-06 | ChooseGoal, ProposePlan, Travel, Work, Rest, Ask, Trade, Interact; chỉ action type registered; Reserve/Cancel/Wait khi không đủ điều kiện. | ChooseGoal/ProposePlan intention/planner; Travel, Work, Rest, Ask, Trade, Interact, Wait candidate. Reserve/Cancel context-specific. |
| WS-07 | RecordContribution, MergeProjection, SplitContribution, Transform, MarkExhausted, ProposeResonance; không sửa fact gốc. | Karma operations/effects, không actor action. |
| WS-08 | DeclareIntention, Reflect, EvaluatePair, ProposeInsight, ResolveValidatedKoan, RecordUnknown; SDK resolve chỉ khi mapping/chứng cứ/điều kiện được duyệt. | DeclareIntention intention, Reflect candidate; EvaluatePair/Transform/resolve guard system candidate effect. |
| WS-09 | RegisterCandidate, EvaluateEligibility, Rank, Withdraw, Expire, MarkRealized (chỉ Encounter success). | Affinity projection and lifecycle, no forced meeting. |
| WS-10 | RecordDimensionEvidence, RecomputeProjection, Confirm/ContestEvidence, DecayProjection theo policy duyệt, MarkObsolete. | Relation projection; ContestEvidence can become communication action with actor authority. |
| WS-11 | ProposeForm, FormValidated, EmitSignal, DeliverSignal, Weaken, Sever, ReconnectValidated. | Thread form/sever/signal by rules; not selectable default. |
| WS-12 | AddAuthorizedEdge, EndEdge, QueryNeighbors, FindReachablePath, InvalidateCache, UpdateVisibility. | Graph query/mutate projection; authorized relationship action must be separate. |
| WS-13 | RecordEvidence, Confirm/Contest, Recompute, QueryTrustedCandidate, ProposeContact; không tự bảo đảm được giúp. | Trust evidence/projection; ProposeContact only intention. |
| WS-14 | RegisterAchievementEvidence, UpdateAudienceReach, RecomputeRegionalRenown, QueryAccessCandidates. | Renown evidence/projection, not actor RaiseRenown. |
| WS-15 | Observe, FormClaim, Send, Forward, Deliver, Contest, Correct, ForgetProjection theo retention; action cần valid channel. | Observe/Send/Forward/Contest/Correct candidates; FormClaim authority, Deliver/Forget projection system. |
| WS-16 | PostDemand, PostOffer, Match, ReserveProposal, Cancel/Expire, Quote, PublishShortage, ProposeProductionSignal. | PostDemand/PostOffer/Cancel candidate; Match/Expire/Quote/Shortage system. |
| WS-17 | Grow, NaturalDecay, ReproduceByRule, Migrate, HarvestAuthorize, RestoreHabitatByRule; no resource creation by market requests. | Ecology natural transitions; Harvest actor candidate separate permission/stock. |
| WS-18 | Reserve/Release, HarvestToInventory, Start/FinishJob, Consume, Trade, Dispatch/ReceiveShipment, PayWage, TransferAsset with authority. | Start work, Consume, Trade, Dispatch/Receive, Pay/Transfer candidate; reserve/release/finish governed transaction/timer. |
| WS-19 | OpenFromEvidence, Evaluate, ProposeSolution, ClaimAttempt, RecordProgress, Resolve, Expire, Transform; only contract assigns obligations. | Problem evaluation/status system, claim attempt/solution proposal separate. |
| WS-20 | InterpretWish, RequestClarification, ConfirmGoal, SearchCandidates, ProposeNextAction, Revise, Abandon, MarkSatisfiedByPredicate. | Wish parse/confirm/revise/abandon intent workflow; search/propose are not completed actions. |
| WS-21 | ProposeContact, Schedule, TravelRequest, VerifyGates, BeginEncounter, OfferInteraction, Decline, End/Miss. | Contact/travel/decline/offer candidate; actual encounter begin/end by checked result. |
| WS-22 | Offer, Counteroffer, Accept, Decline, Activate, Perform, VerifyProof, Settle, Breach, Cancel, Dispute; transfer only economy command. Change requires new revision and consent. | Offer/Counteroffer/Accept/Decline/Cancel/Dispute actor-controlled; Activate/Verify/Settle/Breach transition; Perform refers registered Action. |
