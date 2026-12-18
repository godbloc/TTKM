# Kiểm tra JSON Schema minh họa

Draft 2020-12: schema meta-validation và 4 example valid. 12 negative tests bị reject đúng kỳ vọng:

- transition falsely registered as action
- no registered handler reference
- waive life guard
- unknown required gate treated as score
- composite with no child graph
- client direct write
- AI proposal without candidate
- rejected receipt with committed outcome and execution time
- choose two different candidates
- AI direct mutation
- clarify without question
- negative duration

Đây chỉ là kiểm tra hình dạng cấu trúc JSON bằng jsonschema. Không phải test domain guard, workflow, AI hay World runtime. Tất cả ruleRef/handlerRef/candidateRef/policyRef và hash trong example giả lập; không có trong SDK/World registry thật, không dùng để deploy.
