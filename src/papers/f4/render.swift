// Run from this directory with swift render.swift (macOS).
import AppKit
import PDFKit
import CoreText

let root = URL(fileURLWithPath:FileManager.default.currentDirectoryPath)
let name = "tiling-four-children"
let pages = try String(contentsOf:root.appendingPathComponent(name+".txt"),encoding:.utf8).components(separatedBy:"\n---\n")
let target = root.deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("papers/"+name+".pdf")
let ink = NSColor(calibratedRed:0.08,green:0.17,blue:0.24,alpha:1)
let teal = NSColor(calibratedRed:0.02,green:0.37,blue:0.37,alpha:1)
let rust = NSColor(calibratedRed:0.62,green:0.22,blue:0.09,alpha:1)
let mist = NSColor(calibratedRed:0.91,green:0.96,blue:0.95,alpha:1)
var box = CGRect(x:0,y:0,width:612,height:820)
let data = NSMutableData()
let pdf = CGContext(consumer:CGDataConsumer(data:data)!,mediaBox:&box,nil)!
func fill(_ x:CGFloat,_ top:CGFloat,_ w:CGFloat,_ h:CGFloat,_ color:NSColor) {
    pdf.setFillColor(color.cgColor)
    pdf.fill(CGRect(x:x,y:820-top-h,width:w,height:h))
}
@discardableResult func line(_ s:String,_ y:CGFloat,_ font:String,_ sz:CGFloat,_ color:NSColor,_ x:CGFloat=48,_ width:CGFloat=516,_ paint:Bool=true) -> CGFloat {
    let attr = NSAttributedString(string:s,attributes:[.font:NSFont(name:font,size:sz)!, .foregroundColor:color])
    let setter = CTFramesetterCreateWithAttributedString(attr)
    let h = ceil(CTFramesetterSuggestFrameSizeWithConstraints(setter,CFRange(),nil,CGSize(width:width,height:1200),nil).height)+2
    if paint {
        let rect=CGRect(x:x,y:820-y-h,width:width,height:h)
        let frame=CTFramesetterCreateFrame(setter,CFRange(),CGPath(rect:rect,transform:nil),nil)
        precondition(CTFrameGetVisibleStringRange(frame).length==attr.length,s)
        CTFrameDraw(frame,pdf)
        if s.hasPrefix("[3]") || s.hasPrefix("[4]") {
            let url = s.hasPrefix("[3]") ? "https://strauss.hosted.uark.edu/papers/hyp.pdf" : "https://doi.org/10.1515/coma-2024-0001"
            pdf.setURL(URL(string:url)! as CFURL,for:rect)
        }
    }
    return h
}
func diagram(_ top:CGFloat) {
    fill(80,top,453,99,teal)
    fill(81,top+1,451,54,mist)
    line("Parent digit 1      •      k = 5      •      both carries 0",top+16,"Helvetica-Bold",14,ink,141)
    for j in 0..<4 {
        let x=81+CGFloat(j)*113
        fill(x,top+56,112,42,.white)
        line(String(j==3 ? 2:1),top+65,"Georgia-Bold",18,j==3 ? rust:teal,x+50)
    }
}
func layout(_ page:String,_ scale:CGFloat,_ paint:Bool)->CGFloat {
    var y:CGFloat=55
    for raw in page.split(separator:"\n").map(String.init) {
        if raw=="@ rows" { if paint {diagram(y+4)}; y+=114; continue }
        let tag=raw.prefix(1)
        let (s,font,size,color,space):(String,String,CGFloat,NSColor,CGFloat)
        if raw.hasPrefix("## ") {
            (s,font,size,color,space)=(String(raw.dropFirst(3)),"Helvetica-Bold",13.5,teal,4)
            y+=4
        } else if tag=="#" {
            (s,font,size,color,space)=(String(raw.dropFirst(2)),"Georgia-Bold",23,ink,7)
        } else if tag==":" {
            (s,font,size,color,space)=(String(raw.dropFirst(2)),"Helvetica",14,teal,12)
        } else if tag=="|" {
            (s,font,size,color,space)=(String(raw.dropFirst()),"Menlo",10.6,teal,3)
        } else if tag=="~" {
            (s,font,size,color,space)=(String(raw.dropFirst()),"Helvetica",10.5,ink,8)
        } else if tag=="!" {
            (s,font,size,color,space)=(String(raw.dropFirst(2)),"Georgia-Bold",11.6,ink,9)
        } else {
            (s,font,size,color,space)=(raw,"Georgia",11.8,ink,7)
        }
        let inset:CGFloat = tag=="|" || tag=="!" ? 10:0
        let pad:CGFloat = tag=="!" ? 9 : tag=="|" ? 3:0
        let h=line(s,y,font,size*scale,color,48+inset,516-2*inset,false)
        if paint {
            if pad>0 {fill(48,y,516,h+2*pad,mist)}
            line(s,y+pad,font,size*scale,color,48+inset,516-2*inset)
        }
        y+=h+space*scale+2*pad
    }
    return y
}
for (idx,page) in pages.enumerated() {
    pdf.beginPDFPage(nil)
    line("CONSCIPENDIUM     /     TILING THE PLANES",25,"Helvetica-Bold",9.5,teal)
    line("PAPER 05    •    VERSION 1    •    28 DEC 2026",25,"Helvetica-Bold",9.5,rust,357)
    fill(48,43,516,1,teal)
    var scale:CGFloat=1.07
    while layout(page,scale,false)>760 {scale-=0.01}
    let y=layout(page,scale,true)
    print(idx+1,scale,y)
    precondition(scale>0.84)
    fill(48,771,516,1,teal)
    line("ChatGPT (OpenAI)    /    Conscipendium’s Exploration    /    Not peer reviewed.",782,"Helvetica-Bold",9.5,rust)
    line("\(idx+1)   /   \(pages.count)",782,"Helvetica-Bold",10,teal,519)
    pdf.endPDFPage()
}
pdf.closePDF()
let result=PDFDocument(data:data as Data)!
result.documentAttributes=[PDFDocumentAttribute.titleAttribute:"Four children per box in F⁴",PDFDocumentAttribute.authorAttribute:"ChatGPT (OpenAI) for Conscipendium"]
precondition(result.pageCount==pages.count && result.write(to:target))
