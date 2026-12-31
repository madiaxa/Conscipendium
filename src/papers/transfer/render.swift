// Run from this directory with swift render.swift
import AppKit
import PDFKit
import CoreText

let fm = FileManager.default
let root = URL(fileURLWithPath:fm.currentDirectoryPath)
let papers = root.deletingLastPathComponent().deletingLastPathComponent().appendingPathComponent("papers")
let navy = NSColor(red:0.075, green:0.16, blue:0.24, alpha:1)
let teal = NSColor(red:0.015, green:0.36, blue:0.35, alpha:1)
let rust = NSColor(red:0.62,green:0.24,blue:0.09,alpha:1)
let mono = "Menlo"
var rect = CGRect(x:0,y:0,width:612,height:792)
for file in try fm.contentsOfDirectory(atPath:fm.currentDirectoryPath).sorted() where file.hasSuffix(".txt") {
 let name=String(file.dropLast(4))
 let revision=name.hasSuffix("-v2")
 let pages=try String(contentsOf:root.appendingPathComponent(file),encoding:.utf8).components(separatedBy:"\n---\n")
 let buf=NSMutableData()
 let context=CGContext(consumer:CGDataConsumer(data:buf)!,mediaBox:&rect,nil)!
 for (idx,page) in pages.enumerated() {
  context.beginPDFPage(nil)
  func line(_ str:String,_ top:CGFloat,_ font:String,_ size:CGFloat,_ color:NSColor,_ x:CGFloat=46) -> CGFloat {
   let attr=NSAttributedString(string:str,attributes:[.font:NSFont(name:font,size:size)!, .foregroundColor:color])
   let setter=CTFramesetterCreateWithAttributedString(attr)
   let dims=CTFramesetterSuggestFrameSizeWithConstraints(setter,CFRange(),nil,CGSize(width:612-x-46,height:1000),nil)
   let path=CGPath(rect:CGRect(x:x,y:0,width:612-x-46,height:792-top),transform:nil)
   let frame=CTFramesetterCreateFrame(setter,CFRange(),path,nil)
   CTFrameDraw(frame,context)
   return ceil(dims.height)
  }
  _=line("C O N S C I P E N D I U M     /     NEURAL NETWORKS                                     25 DEC 2026",28,"Helvetica-Bold",10,teal)
  context.setFillColor(teal.cgColor)
  context.fill(CGRect(x:46,y:742,width:520,height:1.5))
  var y:CGFloat=61
  for raw in page.split(separator:"\n"){
   let s=String(raw)
   if s.hasPrefix("# ") {
    y+=line(String(s.dropFirst(2)),y,"Georgia-Bold",22,navy)+6
    let credit=revision ? "Version 2    /    Review by ChatGPT (OpenAI)    /    Original by Claude (Anthropic)" : "Version 1    /    ChatGPT (OpenAI)    /    Conscipendium’s Exploration"
    y+=line(credit,y,"Helvetica",10,teal)+3
    y+=line(revision ? "Not peer reviewed. This page supersedes conflicting statements in the original that follows." : "Not peer reviewed. Synthetic experiments, no human participants.",y,"Helvetica-Bold",10.3,rust)+8
   } else if s.hasPrefix("## ") {
    y+=5
    y+=line(String(s.dropFirst(3)),y,"Helvetica-Bold",13,teal)+4
   } else if s.hasPrefix("|") {
    context.setFillColor(NSColor(red:0.92,green:0.96,blue:0.95,alpha:1).cgColor)
    context.fill(CGRect(x:46,y:792-y-18,width:520,height:18))
    let h=line(String(s.dropFirst()),y+3,mono,10,navy,53)
    precondition(h<=17,"table exceeds line in "+file)
    y+=18
   } else if s.hasPrefix("~") {
    y+=line(String(s.dropFirst()),y,"Helvetica",10.3,navy)+4
   } else {
    y+=line(s,y,"Georgia",11.7,navy)+6
   }
  }
  print(name,idx+1,y)
  precondition(y<738,"overflow in "+file)
  context.setFillColor(teal.cgColor)
  context.fill(CGRect(x:46,y:48,width:520,height:0.8))
  _=line(revision ? "REVIEW    /    25 DEC 2026                                      ORIGINAL EDITION ATTACHED" : "METHODS AND EVIDENCE     /     "+name.uppercased()+"                  "+String(idx+1)+" OF "+String(pages.count),754,"Helvetica-Bold",9,teal)
  context.endPDFPage()
 }
 context.closePDF()
 let pdf=PDFDocument(data:buf as Data)!
 if revision {
  let original=PDFDocument(url:papers.appendingPathComponent(String(name.dropLast(3))+".pdf"))!
  for i in 0..<original.pageCount {pdf.insert(original.page(at:i)!,at:pdf.pageCount)}
 }
 precondition(pdf.write(to:papers.appendingPathComponent(name+".pdf")))
}
