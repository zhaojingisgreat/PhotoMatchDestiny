/**
 * PDF 生成 API 路由
 * 使用 @react-pdf/renderer 生成精美 PDF 报告
 */

import { NextRequest, NextResponse } from 'next/server';
import { renderToStream } from '@react-pdf/renderer';
import { OverallResult } from '@/types/analysis';
import { PDFReport } from '@/lib/pdf-generator';
import React from 'react';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const result: OverallResult = await request.json();

    // 校验核心数据结构，避免不完整/旧版数据导致 PDF 渲染时解构崩溃
    if (
      !result ||
      !result.aiAnalysis ||
      !result.baziAnalysis?.person1 ||
      !result.baziAnalysis?.person2 ||
      !result.baziAnalysis?.compatibility ||
      !result.zodiacAnalysis ||
      !Array.isArray(result.recommendations)
    ) {
      console.error('生成 PDF 失败: 结果数据不完整', {
        hasAi: Boolean(result?.aiAnalysis),
        hasBazi: Boolean(result?.baziAnalysis),
        hasZodiac: Boolean(result?.zodiacAnalysis),
      });
      return NextResponse.json(
        { error: '结果数据不完整，无法生成 PDF。请重新进行一次分析后再下载。' },
        { status: 400 }
      );
    }

    // 生成 PDF 流
    const pdfDoc = PDFReport({ result });
    const stream = await renderToStream(pdfDoc);

    // 将 stream 转换为 Buffer
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.from(chunk as Uint8Array));
    }
    const buffer = Buffer.concat(chunks);

    // 返回 PDF 文件
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="compatibility-report-${new Date().toISOString().slice(0, 10)}.pdf"`,
        'Content-Length': buffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('生成 PDF 失败:', error);
    return NextResponse.json(
      { error: 'PDF 生成失败，请稍后重试' },
      { status: 500 }
    );
  }
}
