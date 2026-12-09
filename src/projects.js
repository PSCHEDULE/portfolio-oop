// Confirmed portfolio content. Test-only projects belong in tests, never here.
export const projectRecords = [
  {
    id: 'multilingual-rag', title: 'Multilingual RAG Chatbot', category: 'rag',
    role: '3D MUSE 인턴 · 다국어 RAG',
    summary: '한국어·영어·일본어·중국어 질문을 문서 기반 답변으로 연결했습니다. 질문과 답변의 맥락을 유지하는 청킹부터 검색·재정렬·생성 흐름을 구현했습니다.',
    tags: ['Python', 'LangGraph', 'Qdrant', 'BGE-M3'],
    detailUrl: 'projects/multilingual-rag.html',
    codeUrl: 'https://github.com/PSCHEDULE/multilingual-rag-chatbot'
  },
  {
    id: 'policy-pass', title: 'Policy Pass', category: 'rag',
    role: '캡스톤 팀 프로젝트 · 백엔드 개발',
    summary: 'FastAPI 백엔드, FAISS 검색 구조, AWS 배포 환경을 구성했습니다. 객체의 책임과 테스트 근거를 함께 소개합니다.',
    tags: ['FastAPI', 'FAISS', 'AWS'], detailUrl: 'projects/policy-pass.html',
    codeUrl: 'https://github.com/RAG-QnA-Eval-Lab/policy-pass-be'
  },
  {
    id: 'dot-ai', title: 'Dot AI', category: 'rag',
    role: '개인 프로젝트 · 문서 기반 Q&A',
    summary: 'PDF·TXT·MD 업로드부터 청킹, 임베딩, 검색과 생성까지 연결했습니다. 문서 처리 로직과 인터페이스를 분리했습니다.',
    tags: ['Streamlit', 'LangChain', 'Chroma'], detailUrl: 'projects/dot-ai.html',
    codeUrl: 'https://github.com/PSCHEDULE/rag-evaluation-pipeline'
  },
  {
    id: 'hufs-lost-found', title: 'HUFS Lost & Found', category: 'matching',
    role: '학부 팀 프로젝트 · AI 매칭 담당',
    summary: '분실물·습득물 정보의 임베딩 유사도를 활용한 AI 매칭 기능을 개발했습니다.',
    tags: ['OpenAI Embedding', 'Pinecone'], detailUrl: 'projects/hufs-lost-found.html',
    codeUrl: null
  }
];
