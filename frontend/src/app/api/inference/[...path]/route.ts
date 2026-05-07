import { NextRequest, NextResponse } from 'next/server';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const pathParts = (await params).path;
  const path = pathParts.join('/');
  const backendUrl = `http://backend-gpu:8000/api/v1/inference/${path}`;

  console.log(`[Proxy] POST ${backendUrl}`);

  try {
    const formData = await request.formData();
    
    const response = await fetch(backendUrl, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    console.log(`[Proxy] POST Response ${response.status}`);
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error('[Proxy] POST Error:', error);
    return NextResponse.json({ detail: error.message || 'Internal Proxy Error' }, { status: 500 });
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const pathParts = (await params).path;
  const path = pathParts.join('/');
  const backendUrl = `http://backend-gpu:8000/api/v1/inference/${path}${request.nextUrl.search}`;

  console.log(`[Proxy] GET ${backendUrl}`);

  try {
    const response = await fetch(backendUrl, {
      method: 'GET',
    });

    if (!response.ok) {
       console.log(`[Proxy] GET Error Response ${response.status}`);
       return new NextResponse(null, { status: response.status });
    }

    const contentType = response.headers.get('content-type');
    if (contentType?.includes('audio') || contentType?.includes('application/octet-stream')) {
      const blob = await response.blob();
      return new NextResponse(blob, {
        headers: {
          'Content-Type': contentType,
        },
      });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('[Proxy] GET Error:', error);
    return NextResponse.json({ detail: error.message || 'Internal Proxy Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const pathParts = (await params).path;
  const path = pathParts.join('/');
  const backendUrl = `http://backend-gpu:8000/api/v1/inference/${path}`;

  console.log(`[Proxy] DELETE ${backendUrl}`);

  try {
    const response = await fetch(backendUrl, {
      method: 'DELETE',
    });

    const contentType = response.headers.get('content-type');
    let data;
    if (contentType?.includes('application/json')) {
      data = await response.json();
    } else {
      data = { message: await response.text() };
    }

    console.log(`[Proxy] DELETE Response ${response.status}`, data);
    return NextResponse.json(data, { status: response.status });
  } catch (error: any) {
    console.error('[Proxy] DELETE Error:', error);
    return NextResponse.json({ detail: error.message || 'Internal Proxy Error' }, { status: 500 });
  }
}
