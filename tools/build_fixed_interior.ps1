param(
  [string]$PackPath,
  [string]$StickerScs,
  [string]$OutPath,
  [string]$Handle = 'khenrique99'
)

$ErrorActionPreference = 'Stop'
$docs = [Environment]::GetFolderPath([Environment+SpecialFolder]::MyDocuments)
$modDir = Join-Path $docs 'Euro Truck Simulator 2\mod'
if (-not $PackPath) { $PackPath = Join-Path $modDir 'Pack Acessorios dos Volvo_FH5.scs' }
if (-not $StickerScs) { $StickerScs = Join-Path $modDir 'Insta_Sticker_Volante_khenrique99.scs' }
if (-not $OutPath) { $OutPath = Join-Path $modDir ('Insta_Sticker_Fixo_' + $Handle + '.scs') }
if (-not (Test-Path -LiteralPath $PackPath)) { throw "Pack FH5 não encontrado: $PackPath" }
if (-not (Test-Path -LiteralPath $StickerScs)) { throw "Mod do adesivo não encontrado: $StickerScs" }
if (-not (Test-Path -LiteralPath (Split-Path -Parent $OutPath))) { throw "Pasta de saída não encontrada: $(Split-Path -Parent $OutPath)" }
if (Test-Path -LiteralPath $OutPath) { throw "A saída já existe; remova ou renomeie antes de gerar: $OutPath" }

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem

$source = @'
using System;
using System.IO;
using System.Text;
using System.IO.Compression;

public static class FixedInteriorPatch {
    const ulong K0=0xc3a5c85c97cb3127UL, K1=0xb492b66fbe98f273UL, K2=0x9ae16a3b2f90404fUL, K3=0xc949d7c7509e6557UL, KM=0x9ddfea08eb382d69UL;
    static ulong Rot(ulong v,int s){return s==0?v:(v>>s)|(v<<(64-s));}
    static ulong Smix(ulong v){return v^(v>>47);}
    static ulong F64(byte[] b,int i){return BitConverter.ToUInt64(b,i);}
    static ulong F32(byte[] b,int i){return BitConverter.ToUInt32(b,i);}
    static ulong H16(ulong u,ulong v,ulong mul){unchecked{ulong a=(u^v)*mul;a^=a>>47;ulong b=(v^a)*mul;b^=b>>47;b*=mul;return b;}}
    static ulong H0(byte[] s,int len){unchecked{ulong L=(ulong)len;if(len>8){ulong a=F64(s,0),b=F64(s,len-8);return H16(a,Rot(b+L,len),KM)^b;}if(len>=4){ulong a=F32(s,0);return H16(L+(a<<3),F32(s,len-4),KM);}if(len>0){ulong a=s[0],b=s[len>>1],c=s[len-1];ulong y=a+(b<<8),z=L+(c<<2);return Smix((y*K2)^(z*K3))*K2;}return K2;}}
    static ulong H17(byte[] s,int len){unchecked{ulong L=(ulong)len,a=F64(s,0)*K1,b=F64(s,8),c=F64(s,len-8)*K2,d=F64(s,len-16)*K0;return H16(Rot(a-b,43)+Rot(c,30)+d,a+Rot(b^K3,20)-c+L,KM);}}
    static void Weak(ulong w,ulong x,ulong y,ulong z,ulong a,ulong b,out ulong o1,out ulong o2){unchecked{a+=w;b=Rot(b+a+z,21);ulong c=a;a+=x;a+=y;b+=Rot(a,44);o1=a+z;o2=b+c;}}
    static void WeakS(byte[] s,int i,ulong a,ulong b,out ulong o1,out ulong o2){Weak(F64(s,i),F64(s,i+8),F64(s,i+16),F64(s,i+24),a,b,out o1,out o2);}
    static ulong H33(byte[] s,int len){unchecked{ulong L=(ulong)len,z=F64(s,24),a=F64(s,0)+(L+F64(s,len-16))*K0,b=Rot(a+z,52),c=Rot(a,37);a+=F64(s,8);c+=Rot(a,7);a+=F64(s,16);ulong vf=a+z,vs=b+Rot(a,31)+c;a=F64(s,16)+F64(s,len-32);z=F64(s,len-8);b=Rot(a+z,52);c=Rot(a,37);a+=F64(s,len-24);c+=Rot(a,7);a+=F64(s,len-16);ulong wf=a+z,ws=b+Rot(a,31)+c;ulong r=Smix((vf+ws)*K2+(wf+vs)*K0);return Smix(r*K0+vs)*K2;}}
    static ulong Hash(byte[] s){int len=s.Length;if(len<=32)return len<=16?H0(s,len):H17(s,len);if(len<=64)return H33(s,len);unchecked{ulong x=F64(s,len-40),y=F64(s,len-16)+F64(s,len-56),z=H16(F64(s,len-48)+(ulong)len,F64(s,len-24),KM),v0,v1,w0,w1;WeakS(s,len-64,(ulong)len,z,out v0,out v1);WeakS(s,len-32,y+K1,x,out w0,out w1);x=x*K1+F64(s,0);int p=0;len=(len-1)&~63;do{x=Rot(x+y+v0+F64(s,p+8),37)*K1;y=Rot(y+v1+F64(s,p+48),42)*K1;x^=w1;y+=v0+F64(s,p+40);z=Rot(z+w0,33)*K1;ulong nv0,nv1,nw0,nw1;WeakS(s,p,v1*K1,x+w0,out nv0,out nv1);WeakS(s,p+32,z+w1,y+F64(s,p+16),out nw0,out nw1);v0=nv0;v1=nv1;w0=nw0;w1=nw1;ulong t=z;z=x;x=t;p+=64;len-=64;}while(len!=0);return H16(H16(v0,w0,KM)+Smix(y)*K1+z,H16(v1,w1,KM)+x,KM);}}
    static int I32(byte[] b,int o){return BitConverter.ToInt32(b,o);}
    static uint U32(byte[] b,int o){return BitConverter.ToUInt32(b,o);}
    static ulong U64(byte[] b,int o){return BitConverter.ToUInt64(b,o);}
    static float F32At(byte[] b,int o){return BitConverter.ToSingle(b,o);}
    static void W32(byte[] b,int o,int v){Buffer.BlockCopy(BitConverter.GetBytes(v),0,b,o,4);}
    static void WU32(byte[] b,int o,uint v){Buffer.BlockCopy(BitConverter.GetBytes(v),0,b,o,4);}
    static void WF32(byte[] b,int o,float v){Buffer.BlockCopy(BitConverter.GetBytes(v),0,b,o,4);}
    static string Untok(ulong v){const string a="\0"+"0123456789"+"abcdefghijklmnopqrstuvwxyz"+"_";StringBuilder s=new StringBuilder();while(v>0){s.Append(a[(int)(v%38)]);v/=38;}return s.ToString();}

    public static byte[] ExtractHashFs(string pack,string path){
        ulong want=Hash(Encoding.UTF8.GetBytes(path));
        using(FileStream f=File.OpenRead(pack)){
            byte[] h=new byte[20];if(f.Read(h,0,20)!=20)throw new InvalidDataException("HashFS header truncated");
            uint count=U32(h,12),start=U32(h,16);int tableSize=checked((int)count*32);byte[] table=new byte[tableSize];f.Position=start;
            int read=0;while(read<table.Length){int n=f.Read(table,read,table.Length-read);if(n==0)throw new EndOfStreamException();read+=n;}
            for(int i=0;i<(int)count;i++){int o=i*32;if(U64(table,o)!=want)continue;ulong off=U64(table,o+8);uint flags=U32(table,o+16),size=U32(table,o+28);if(size>int.MaxValue)throw new InvalidDataException("HashFS entry too large");byte[] data=new byte[(int)size];f.Position=(long)off;read=0;while(read<data.Length){int n=f.Read(data,read,data.Length-read);if(n==0)throw new EndOfStreamException();read+=n;}if((flags&2)==0)return data;if(data.Length<6)throw new InvalidDataException("Compressed HashFS entry is truncated");using(MemoryStream input=new MemoryStream(data,2,data.Length-6))using(DeflateStream ds=new DeflateStream(input,CompressionMode.Decompress))using(MemoryStream output=new MemoryStream()){ds.CopyTo(output);return output.ToArray();}}
        }
        throw new FileNotFoundException("Path not found in FH5 pack: "+path);
    }

    static int FindPart(byte[] pmg,string wanted){int n=I32(pmg,8),off=I32(pmg,76),found=-1;for(int i=0;i<n;i++){string name=Untok(U64(pmg,off+24*i));if(name==wanted){if(found!=-1)throw new InvalidDataException("Duplicate PMG part: "+wanted);found=i;}}if(found<0)throw new InvalidDataException("PMG part not found: "+wanted);return found;}
    static void GetLocator(byte[] pmg,string wanted,out float[] pos,out float[] quat){int n=I32(pmg,20),off=I32(pmg,80),found=0;pos=null;quat=null;for(int i=0;i<n;i++){int o=off+44*i;if(Untok(U64(pmg,o))!=wanted)continue;found++;pos=new float[]{F32At(pmg,o+8),F32At(pmg,o+12),F32At(pmg,o+16)};quat=new float[]{F32At(pmg,o+24),F32At(pmg,o+28),F32At(pmg,o+32),F32At(pmg,o+36)};}if(found!=1)throw new InvalidDataException("Expected one "+wanted+" locator; found "+found);}
    static bool IsVisible(byte[] pmd,int part){int variants=I32(pmd,16),parts=I32(pmd,20),attrs=I32(pmd,24),valSize=I32(pmd,28),valOff=I32(pmd,48),defOff=I32(pmd,52),linkOff=I32(pmd,44);if(part<0||part>=parts)throw new InvalidDataException("Part index is outside PMD");int first=I32(pmd,linkOff+8*part),last=I32(pmd,linkOff+8*part+4);for(int a=first;a<last&&a<attrs;a++){int o=defOff+16*a;if(Untok(U64(pmd,o))!="visible")continue;int valueOffset=I32(pmd,o+12);for(int v=0;v<variants;v++)if(I32(pmd,valOff+v*valSize+valueOffset)==0)return false;return true;}return false;}
    public static string MaterialPath(byte[] pmd,int material){int count=I32(pmd,4),table=I32(pmd,56);if(material<0||material>=count)throw new InvalidDataException("Material index outside PMD");int off=I32(pmd,table+4*material),end=off;while(end<pmd.Length&&pmd[end]!=0)end++;if(end==pmd.Length)throw new InvalidDataException("PMD material string is unterminated");return Encoding.UTF8.GetString(pmd,off,end-off);}
    public static byte[] MergePmg(byte[] basePmg,byte[] stickerPmg,byte[] basePmd,int material){
        if(U32(basePmg,0)!=0x506d6715||U32(stickerPmg,0)!=0x506d6715)throw new InvalidDataException("Unexpected PMG version");
        int baseCount=I32(basePmg,4),partIndex=FindPart(basePmg,"part_24"),partsOff=I32(basePmg,76),piecesOff=I32(basePmg,84),strOff=I32(basePmg,88),strSize=I32(basePmg,92),vtxOff=I32(basePmg,96),vtxSize=I32(basePmg,100),idxOff=I32(basePmg,104),idxSize=I32(basePmg,108);
        if(I32(basePmg,8)!=I32(basePmd,20)||I32(basePmd,12)!=baseCount)throw new InvalidDataException("PMG/PMD part or piece counts do not match");
        if(!IsVisible(basePmd,partIndex))throw new InvalidDataException("part_24 is not visible in every interior variant");
        int partEntry=partsOff+24*partIndex;if(I32(basePmg,partEntry+12)+I32(basePmg,partEntry+8)!=baseCount)throw new InvalidDataException("part_24 is not the final contiguous PMG part");
        int stickerCount=I32(stickerPmg,4);if(stickerCount!=1)throw new InvalidDataException("Sticker model must contain one piece");
        int sp=I32(stickerPmg,84),sc=I32(stickerPmg,96),sourcePiece=sp,verts=I32(stickerPmg,sourcePiece+4),indices=I32(stickerPmg,sourcePiece),stride=I32(stickerPmg,sourcePiece+60);
        int sourceVtxOff=I32(stickerPmg,96),sourceIdxOff=I32(stickerPmg,104),sourceVtxSize=I32(stickerPmg,100),sourceIdxSize=I32(stickerPmg,108);
        if(stride!=36||sourceVtxSize!=verts*stride||sourceIdxSize!=indices*2)throw new InvalidDataException("Unexpected sticker vertex layout");
        int posRel=I32(stickerPmg,sourcePiece+64)-sourceVtxOff,nrmRel=I32(stickerPmg,sourcePiece+68)-sourceVtxOff;
        if(posRel<0||nrmRel<0)throw new InvalidDataException("Invalid sticker position/normal streams");
        int stickerVtxBytes=sourceVtxSize,stickerIdxBytes=sourceIdxSize;
        byte[] newVerts=new byte[stickerVtxBytes];Buffer.BlockCopy(stickerPmg,sourceVtxOff,newVerts,0,stickerVtxBytes);
        float[] pos,quat;GetLocator(basePmg,"set_dashbrd",out pos,out quat);
        double w=quat[0],x=quat[1],y=quat[2],z=quat[3];
        float[] mn=new float[]{float.PositiveInfinity,float.PositiveInfinity,float.PositiveInfinity},mx=new float[]{float.NegativeInfinity,float.NegativeInfinity,float.NegativeInfinity};
        for(int i=0;i<verts;i++){int o=i*stride;float px=F32At(newVerts,o+posRel),py=F32At(newVerts,o+posRel+4),pz=F32At(newVerts,o+posRel+8);float wx=(float)((1-2*(y*y+z*z))*px+2*(x*y-w*z)*py+2*(x*z+w*y)*pz+pos[0]);float wy=(float)(2*(x*y+w*z)*px+(1-2*(x*x+z*z))*py+2*(y*z-w*x)*pz+pos[1]);float wz=(float)(2*(x*z-w*y)*px+2*(y*z+w*x)*py+(1-2*(x*x+y*y))*pz+pos[2]);WF32(newVerts,o+posRel,wx);WF32(newVerts,o+posRel+4,wy);WF32(newVerts,o+posRel+8,wz);float nx=F32At(newVerts,o+nrmRel),ny=F32At(newVerts,o+nrmRel+4),nz=F32At(newVerts,o+nrmRel+8);float rx=(float)((1-2*(y*y+z*z))*nx+2*(x*y-w*z)*ny+2*(x*z+w*y)*nz);float ry=(float)(2*(x*y+w*z)*nx+(1-2*(x*x+z*z))*ny+2*(y*z-w*x)*nz);float rz=(float)(2*(x*z-w*y)*nx+2*(y*z+w*x)*ny+(1-2*(x*x+y*y))*nz);WF32(newVerts,o+nrmRel,rx);WF32(newVerts,o+nrmRel+4,ry);WF32(newVerts,o+nrmRel+8,rz);mn[0]=Math.Min(mn[0],wx);mn[1]=Math.Min(mn[1],wy);mn[2]=Math.Min(mn[2],wz);mx[0]=Math.Max(mx[0],wx);mx[1]=Math.Max(mx[1],wy);mx[2]=Math.Max(mx[2],wz);}
        byte[] newIndices=new byte[stickerIdxBytes];Buffer.BlockCopy(stickerPmg,sourceIdxOff,newIndices,0,stickerIdxBytes);
        int newPieceHeadersOff=piecesOff+100*baseCount,newStrOff=strOff+100,newVtxOff=vtxOff+100,newIdxOff=idxOff+100+stickerVtxBytes,newPieceVtxOff=vtxOff+vtxSize+100,newPieceIdxOff=idxOff+idxSize+100+stickerVtxBytes;
        int newLength=checked(basePmg.Length+100+stickerVtxBytes+stickerIdxBytes);byte[] output=new byte[newLength];
        Buffer.BlockCopy(basePmg,0,output,0,piecesOff);
        int partPieces=I32(basePmg,partEntry+8);W32(output,partEntry+8,partPieces+1);
        for(int i=0;i<baseCount;i++){int oldO=piecesOff+100*i,newO=piecesOff+100*i;Buffer.BlockCopy(basePmg,oldO,output,newO,100);for(int f=64;f<=92;f+=4){int v=I32(output,newO+f);if(v!=-1)W32(output,newO+f,v+100);}int idx=I32(output,newO+96);if(idx!=-1)W32(output,newO+96,idx+100+stickerVtxBytes);}
        byte[] piece=new byte[100];Buffer.BlockCopy(stickerPmg,sourcePiece,piece,0,100);W32(piece,16,material);int sourceStride=I32(piece,60);if(sourceStride!=36)throw new InvalidDataException("Sticker stride changed");W32(piece,60,stride);W32(piece,64,newPieceVtxOff);W32(piece,68,newPieceVtxOff+12);W32(piece,72,newPieceVtxOff+28);W32(piece,76,newPieceVtxOff+24);for(int f=80;f<=92;f+=4)W32(piece,f,-1);W32(piece,96,newPieceIdxOff);
        float[] center=new float[3];double diag=0;for(int k=0;k<3;k++)center[k]=(mn[k]+mx[k])*0.5f;for(int i=0;i<verts;i++){int o=i*stride+posRel;double dx=F32At(newVerts,o)-center[0],dy=F32At(newVerts,o+4)-center[1],dz=F32At(newVerts,o+8)-center[2];diag=Math.Max(diag,Math.Sqrt(dx*dx+dy*dy+dz*dz));}for(int k=0;k<3;k++){WF32(piece,20+4*k,center[k]);WF32(piece,36+4*k,mn[k]);WF32(piece,48+4*k,mx[k]);}WF32(piece,32,(float)diag);Buffer.BlockCopy(piece,0,output,newPieceHeadersOff,100);
        Buffer.BlockCopy(basePmg,strOff,output,newStrOff,strSize);Buffer.BlockCopy(basePmg,vtxOff,output,newVtxOff,vtxSize);Buffer.BlockCopy(newVerts,0,output,newVtxOff+vtxSize,stickerVtxBytes);Buffer.BlockCopy(basePmg,idxOff,output,newIdxOff,idxSize);Buffer.BlockCopy(newIndices,0,output,newIdxOff+idxSize,stickerIdxBytes);
        W32(output,4,baseCount+1);W32(output,88,newStrOff);W32(output,96,newVtxOff);W32(output,100,vtxSize+stickerVtxBytes);W32(output,104,newIdxOff);W32(output,108,idxSize+stickerIdxBytes);
        for(int k=0;k<3;k++){float oldMin=F32At(basePmg,48+4*k),oldMax=F32At(basePmg,60+4*k);float allMin=Math.Min(oldMin,mn[k]),allMax=Math.Max(oldMax,mx[k]);WF32(output,48+4*k,allMin);WF32(output,60+4*k,allMax);center[k]=(allMin+allMax)*0.5f;WF32(output,32+4*k,center[k]);}
        double globalDiag=0;for(int mask=0;mask<8;mask++){double dx=((mask&1)==0?F32At(output,48):F32At(output,60))-center[0],dy=((mask&2)==0?F32At(output,52):F32At(output,64))-center[1],dz=((mask&4)==0?F32At(output,56):F32At(output,68))-center[2];globalDiag=Math.Max(globalDiag,Math.Sqrt(dx*dx+dy*dy+dz*dz));}WF32(output,44,(float)globalDiag);
        return output;
    }

    public static byte[] MergePmd(byte[] basePmd,string newMaterial){
        if(U32(basePmd,0)!=4)throw new InvalidDataException("Unexpected PMD version");
        int mats=I32(basePmd,4),looks=I32(basePmd,8),pieces=I32(basePmd,12),table=I32(basePmd,56),data=I32(basePmd,60),block=I32(basePmd,32);
        if(data+block!=basePmd.Length)throw new InvalidDataException("Unexpected PMD material string block");
        for(int i=0;i<mats;i++)if(MaterialPath(basePmd,i)==newMaterial)throw new InvalidDataException("The fixed decal material is already present in PMD");
        byte[] text=Encoding.UTF8.GetBytes(newMaterial+"\0");int delta=checked(looks*4),newData=data+delta,newBlock=block+text.Length,newLength=basePmd.Length+delta+text.Length;byte[] output=new byte[newLength];
        Buffer.BlockCopy(basePmd,0,output,0,table);int newMats=mats+1;
        for(int l=0;l<looks;l++){for(int m=0;m<mats;m++){uint off=U32(basePmd,table+4*(l*mats+m));WU32(output,table+4*(l*newMats+m),off+(uint)delta);}WU32(output,table+4*(l*newMats+mats),(uint)(newData+block));}
        Buffer.BlockCopy(basePmd,data,output,newData,block);Buffer.BlockCopy(text,0,output,newData+block,text.Length);W32(output,4,newMats);W32(output,12,pieces+1);W32(output,32,newBlock);W32(output,60,newData);return output;
    }
}
'@
Add-Type -TypeDefinition $source -Language CSharp

$interiorPmgPath = 'vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmg'
$interiorPmdPath = 'vehicle/truck/volvo_fh_2021/tonho_nunes/interior/24_gt.pmd'
$basePmg = [FixedInteriorPatch]::ExtractHashFs($PackPath, $interiorPmgPath)
$basePmd = [FixedInteriorPatch]::ExtractHashFs($PackPath, $interiorPmdPath)

$stickerZip = [IO.Compression.ZipFile]::OpenRead($StickerScs)
try {
  function Read-ZipEntryBytes($archive, $name) {
    $entry = $archive.GetEntry($name)
    if (-not $entry) { throw "Entrada ausente no mod do adesivo: $name" }
    $stream = $entry.Open()
    $memory = New-Object IO.MemoryStream
    try { $stream.CopyTo($memory); return $memory.ToArray() }
    finally { $memory.Dispose(); $stream.Dispose() }
  }
  $stickerPmg = Read-ZipEntryBytes $stickerZip 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.pmg'
  $stickerPmd = Read-ZipEntryBytes $stickerZip 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.pmd'
  $stickerMat = Read-ZipEntryBytes $stickerZip 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.mat'
  $stickerTobj = Read-ZipEntryBytes $stickerZip 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.tobj'
  $stickerDds = Read-ZipEntryBytes $stickerZip 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.dds'
}
finally { $stickerZip.Dispose() }

$materialPath = [FixedInteriorPatch]::MaterialPath($stickerPmd, 0)
$fixedPmg = [FixedInteriorPatch]::MergePmg($basePmg, $stickerPmg, $basePmd, ([BitConverter]::ToInt32($basePmd, 4)))
$fixedPmd = [FixedInteriorPatch]::MergePmd($basePmd, $materialPath)
$utf8 = New-Object Text.UTF8Encoding($false)
$manifest = "SiiNunit`r`n{`r`nmod_package : .instafixed {`r`n`tpackage_version: `"0.1`"`r`n`tdisplay_name: `"Insta Sticker FH5 (fixo) - @$Handle`"`r`n`tauthor: `"Insta Sticker Generator`"`r`n`tdescription_file: `"readme.txt`"`r`n`tmp_mod_optional: true`r`n}`r`n}"
$readme = "Adesivo fixo no interior 24_gt do FH5. Não é item de loja e não ocupa o encaixe das canecas.`r`nAtive este mod depois do Pack Acessorios dos Volvo FH5. Este arquivo local inclui uma cópia modificada do interior usado pelo pack."

$outputStream = [IO.File]::Open($OutPath, [IO.FileMode]::CreateNew, [IO.FileAccess]::ReadWrite, [IO.FileShare]::None)
$archive = New-Object IO.Compression.ZipArchive($outputStream, [IO.Compression.ZipArchiveMode]::Create, $false)
try {
  function Add-ZipEntryBytes($archive, $name, [byte[]]$bytes) {
    $entry = $archive.CreateEntry($name, [IO.Compression.CompressionLevel]::NoCompression)
    $stream = $entry.Open()
    try { $stream.Write($bytes, 0, $bytes.Length) }
    finally { $stream.Dispose() }
  }
  Add-ZipEntryBytes $archive 'manifest.sii' $utf8.GetBytes($manifest)
  Add-ZipEntryBytes $archive 'readme.txt' $utf8.GetBytes($readme)
  Add-ZipEntryBytes $archive $interiorPmgPath $fixedPmg
  Add-ZipEntryBytes $archive $interiorPmdPath $fixedPmd
  Add-ZipEntryBytes $archive 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.mat' $stickerMat
  Add-ZipEntryBytes $archive 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.tobj' $stickerTobj
  Add-ZipEntryBytes $archive 'vehicle/truck/upgrade/interior_decors/insta_sticker_wheel/insta_tag.dds' $stickerDds
}
catch {
  $archive.Dispose()
  $outputStream.Dispose()
  if (Test-Path -LiteralPath $OutPath) { Remove-Item -LiteralPath $OutPath }
  throw
}
finally {
  if ($archive) { $archive.Dispose() }
  if ($outputStream) { $outputStream.Dispose() }
}

$check = [IO.Compression.ZipFile]::OpenRead($OutPath)
try {
  if (-not $check.GetEntry($interiorPmgPath) -or -not $check.GetEntry($interiorPmdPath)) { throw 'Generated fixed SCS is missing the patched interior model' }
  if ($check.GetEntry('def/vehicle/addon_hookups/instawheel.sii')) { throw 'Generated fixed SCS must not contain a shop accessory definition' }
}
finally { $check.Dispose() }

Get-Item -LiteralPath $OutPath | Select-Object FullName, Length, LastWriteTime | Format-List
Write-Output 'Fixed interior patch created. Disable the previous Insta_Sticker_Volante shop-accessory mod.'
