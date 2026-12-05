/* global jest */
import '@testing-library/jest-dom';

// Next.js uses SVGR for this icon, while Jest treats SVG imports as static assets.
jest.mock('@/shared/assets/icons/check.svg', () => () => null);

// @vercel/analytics는 ESM(.mjs)만 배포해 Jest가 node_modules를 변환하지 못한다.
// 테스트에서는 실제 전송이 필요 없으므로 비워 두고, 호출 여부를 보는 테스트는
// jest.mocked(track)으로 확인한다.
jest.mock('@vercel/analytics', () => ({ track: jest.fn() }));
